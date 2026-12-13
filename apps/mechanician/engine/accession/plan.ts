/** @file Plans an Accession pass: resolves every rule's targets and values before anything is written. */

import type { App, TFile } from 'obsidian';

import { errorMessage } from '../errors/report';
import { toWikilink } from '../frontmatter/note-identity';
import { readFrontmatter, toLinkList } from '../frontmatter/read-frontmatter';
import { resolveNoteFile } from '../resolution/resolve-note-file';

import type {
	AccessionRule,
	AccessionSkip,
	ClassInstance,
} from '@lvnacy/mechanician-pact';
import type { AccessionPlan, PlannedPush } from '../../types';

/** What the planning of one rule reads and records. */
interface RuleContext {
	app: App;
	layoutKeys: ReadonlySet<string>;
	rule: AccessionRule;
	ruleIndex: number;
	skipped: AccessionSkip[];
	source: ClassInstance;
	sourcePath: string;
}

/**
 * Keeps the files whose `class` is one the rule allows. A mismatch is an error in a strict rule and a skip in a lenient one.
 * @param context The rule being planned.
 * @param files The candidate targets.
 * @returns The files that pass.
 */
function checkTargetClass(context: RuleContext, files: TFile[]): TFile[] {
	const { app, rule } = context;

	return files.filter((file) => {
		const actual = readFrontmatter(app, file).class;
		if (typeof actual === 'string' && rule.targetClass.includes(actual)) {
			return true;
		}
		const found = typeof actual === 'string' ? `class "${ actual }"` : 'no class';
		fail(context, `${ file.basename } has ${ found }; expected ${ rule.targetClass.join(' or ') }.`);
		return false;
	});
}

/**
 * Reports a planning failure: throws for a strict rule, records a skip for a lenient one.
 * @param context The rule being planned.
 * @param reason What went wrong.
 * @returns `null`, for a lenient rule.
 */
function fail(context: RuleContext, reason: string): null {
	const {
		rule,
		ruleIndex,
		skipped,
	} = context;
	const message = `Accession rule ${ ruleIndex + 1 }: ${ reason }`;

	if (rule.strict) {
		throw new Error(message);
	}

	skipped.push({ ruleIndex, reason: message });
	return null;
}

/**
 * Returns the links the creating note holds in a field, or none when the field is not in the class's layout.
 * @param context The rule being planned.
 * @param field The field name.
 * @returns The links.
 */
function linksIn(context: RuleContext, field: string): string[] {
	const { layoutKeys, source } = context;
	return layoutKeys.has(field) ? toLinkList(source.fieldValue(field)) : [];
}

/**
 * Resolves every rule's targets and values. A strict rule that meets an unresolvable link or a class mismatch throws; a lenient rule records a skip.
 * @param app The Obsidian app.
 * @param source The creating note.
 * @param sourcePath The path of the creating note.
 * @param layoutKeys The keys of the creating note's class layout.
 * @param rules The rules to plan.
 * @returns The plan.
 */
export function planAccession(
	app: App,
	source: ClassInstance,
	sourcePath: string,
	layoutKeys: ReadonlySet<string>,
	rules: AccessionRule[]
): AccessionPlan {
	const skipped: AccessionSkip[] = [];

	const pushes = rules.flatMap((rule, ruleIndex) => planRule({
		app,
		layoutKeys,
		rule,
		ruleIndex,
		skipped,
		source,
		sourcePath,
	}));

	return { pushes, skipped };
}

/**
 * Plans one rule: every target crossed with every value.
 * @param context The rule being planned.
 * @returns The planned pushes.
 */
function planRule(context: RuleContext): PlannedPush[] {
	const { rule } = context;
	const targets = checkTargetClass(context, uniqueFiles(reachTargets(context)));
	if (targets.length === 0) {
		return [];
	}

	const values = resolveValues(context);
	return targets.flatMap((target) => values.map((value) => ({
		target,
		targetField: rule.targetField,
		value,
	})));
}

/**
 * Resolves the notes named in the rule's `from` fields, then, when the rule has a `through` field, the notes that field names on each of them.
 * @param context The rule being planned.
 * @returns The notes the rule pushes into, before the class check.
 */
function reachTargets(context: RuleContext): TFile[] {
	const {
		app,
		rule,
		sourcePath,
	} = context;
	const direct = resolveAll(
		context,
		rule.from.flatMap((field) => linksIn(context, field)),
		sourcePath
	);

	const { through } = rule;
	if (through === undefined) {
		return direct;
	}

	return direct.flatMap((intermediate) => resolveAll(
		context,
		toLinkList(readFrontmatter(app, intermediate)[through]),
		intermediate.path
	));
}

/**
 * Resolves every link, dropping the ones that fail in a lenient rule.
 * @param context The rule being planned.
 * @param links The wikilinks.
 * @param fromPath The path of the note that contains the links.
 * @returns The resolved notes.
 */
function resolveAll(context: RuleContext, links: string[], fromPath: string): TFile[] {
	return links.flatMap((link) => {
		const file = resolveLink(
			context,
			link,
			fromPath
		);
		return file ? [file] : [];
	});
}

/**
 * Resolves one link relative to the note that contains it.
 * @param context The rule being planned.
 * @param link The wikilink.
 * @param fromPath The path of the note that contains the link.
 * @returns The note, or `null` when the link did not resolve in a lenient rule.
 */
function resolveLink(context: RuleContext, link: string, fromPath: string): TFile | null {
	try {
		return resolveNoteFile(
			context.app,
			fromPath,
			link
		);
	} catch (error) {
		return fail(context, errorMessage(error));
	}
}

/**
 * Returns the values the rule pushes, each as a bare `[[basename]]`.
 * @param context The rule being planned.
 * @returns The values.
 */
function resolveValues(context: RuleContext): string[] {
	const {
		rule,
		source,
		sourcePath,
	} = context;
	if (rule.values === 'self') {
		return [toWikilink(source.filename)];
	}

	const files = resolveAll(
		context,
		rule.values.fields.flatMap((field) => linksIn(context, field)),
		sourcePath
	);
	return [...new Set(files.map((file) => toWikilink(file.basename)))];
}

/**
 * Removes repeated notes, keeping the first of each.
 * @param files The notes.
 * @returns The notes without repeats.
 */
function uniqueFiles(files: TFile[]): TFile[] {
	return [...new Map(files.map((file) => [file.path, file])).values()];
}
