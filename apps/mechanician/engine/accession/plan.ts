/**
 * @file Plans an Accession pass: resolves every rule's
 * targets and values before anything is written.
 */
import type {
	App,
	TFile
} from 'obsidian';
import type {
	AccessionRule,
	AccessionSkip,
	ClassInstance,
	FrontmatterValue,
} from '@lvnacy/mechanician-pact';
import { errorMessage } from '../errors/report';
import { assertNoHash } from '../frontmatter/build-frontmatter-block';
import {
	noteIdentity,
	toWikilink
} from '../frontmatter/note-identity';
import {
	readFrontmatter,
	toLinkList
} from '../frontmatter/read-frontmatter';
import { resolveNoteFile } from '../resolution/resolve-note-file';
import type {
	AccessionPlan,
	DroppedLink,
	PlannedPush,
} from '../../types';

/** What the planning of one rule reads and records. */
interface RuleContext {
	app: App;
	claimed: Map<
		string,
		string
	>;
	dropped: DroppedLink[];
	layoutKeys: ReadonlySet<string>;
	rule: AccessionRule;
	skipped: AccessionSkip[];
	source: ClassInstance;
	sourcePath: string;
}

/**
 * Keeps the files whose `class` is one the rule allows.
 * A mismatch is an error in a strict rule and a skip in a lenient one.
 * @param context The rule being planned.
 * @param files The candidate targets.
 * @returns The files that pass.
 */
function checkTargetClass(context: RuleContext, files: TFile[]): TFile[] {
	const {
		app,
		rule
	} = context;

	return files.filter((file) => {
		const actual = readFrontmatter(
			app,
			file
		).class;
		if (typeof actual === 'string' && rule.targetClass.includes(actual)) {
			return true;
		}
		const found = typeof actual === 'string' ? `class "${ actual }"` : 'no class';
		fail(
			context,
			`${ file.basename } has ${ found }; expected ${ rule.targetClass.join(' or ') }.`
		);
		return false;
	});
}

/**
 * Reports a planning failure: throws for a strict rule,
 * records a skip for a lenient one.
 * @param context The rule being planned.
 * @param reason What went wrong.
 * @returns `null`, for a lenient rule.
 */
function fail(context: RuleContext, reason: string): null {
	const {
		rule,
		skipped,
	} = context;
	const message = `Accession rule "${ rule.id }": ${ reason }`;

	if (rule.strict) {
		throw new Error(message);
	}

	skipped.push({
		ruleId: rule.id,
		reason: message
	});
	return null;
}

/**
 * Returns the links the creating note holds in a field,
 * or none when the field is not in the class's layout.
 * @param context The rule being planned.
 * @param field The field name.
 * @returns The links.
 */
function linksIn(
	context: RuleContext,
	field: string
): string[] {
	const {
		layoutKeys,
		source
	} = context;
	return layoutKeys.has(field) ? toLinkList(source.fieldValue(field)) : [];
}

/**
 * Resolves every rule's targets and values.
 * A strict rule that meets an unresolvable link,
 * a class mismatch, or a cardinality conflict throws;
 * a lenient rule records a skip.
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
	const claimed = new Map<string, string>();
	const dropped: DroppedLink[] = [];
	const skipped: AccessionSkip[] = [];

	const pushes = rules.flatMap((rule) => planRule({
		app,
		claimed,
		dropped,
		layoutKeys,
		rule,
		skipped,
		source,
		sourcePath,
	}));

	return {
		dropped,
		pushes,
		skipped,
	};
}

/**
 * Plans one rule: every target crossed with every value.
 * @param context The rule being planned.
 * @returns The planned pushes.
 */
function planRule(context: RuleContext): PlannedPush[] {
	const { rule } = context;
	const targets = checkTargetClass(
		context,
		uniqueFiles(reachTargets(context))
	);
	const linked = rule.values === 'self' ? null : resolveValues(
		context,
		rule.values.fields
	);
	if (targets.length === 0) {
		return [];
	}

	const values = linked ?? selfValue(context);
	const [first] = values;
	if (rule.cardinality === 'one' && values.length > 1) {
		fail(
			context,
			`"${ rule.targetField }" holds one link, but the rule found ${ values.length }.`
		);
		return [];
	}
	const open = rule.cardinality === 'one' && first !== undefined
		? targets.filter((target) => claimSingle(
			context,
			target,
			first
		))
		: targets;

	return open.flatMap((target) => values.map((value) => ({
		cardinality: rule.cardinality,
		onConflict: rule.onConflict,
		ruleId: rule.id,
		strict: rule.strict,
		target,
		targetField: rule.targetField,
		value,
	})));
}

/**
 * Reserves a `'one'` field for a value. Fails when an earlier rule of
 * this pass claimed the field for a different note, or, in a rule without
 * `onConflict`, when the field names one. A list in the field is left for
 * the push to reject.
 * @param context The rule being planned.
 * @param target The target note.
 * @param value The link to be written.
 * @returns Whether the push can be planned.
 */
function claimSingle(
	context: RuleContext,
	target: TFile,
	value: string
): boolean {
	const {
		app,
		claimed,
		rule,
	} = context;
	const key = `${ target.path }\n${ rule.targetField }`;
	const current = readFrontmatter(
		app,
		target
	)[rule.targetField];
	const identity = noteIdentity(value);

	const taken = claimed.get(key)
		?? (current === undefined || current === null || current === '' || Array.isArray(current)
			? identity
			: typeof current !== 'string' ? null
				: rule.onConflict ? identity : noteIdentity(current));

	if (taken !== identity) {
		fail(
			context,
			`"${ rule.targetField }" in ${ target.basename } already holds something else.`
		);
		return false;
	}
	claimed.set(
		key,
		identity
	);
	return true;
}

/**
 * Resolves the notes named in the rule's `from` fields,
 * then, when the rule has a `through` field, the notes
 * that field names on each of them.
 * @param context The rule being planned.
 * @returns The notes the rule pushes into, before the class check.
 */
function reachTargets(context: RuleContext): TFile[] {
	const { app, rule } = context;
	const direct = rule.from.flatMap((field) => resolveOwn(
		context,
		field
	));

	const { through } = rule;
	if (through === undefined) {
		return direct;
	}

	return direct.flatMap((intermediate) => resolveAll(
		context,
		toLinkList(readFrontmatter(
			app,
			intermediate
		)[through]),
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
 * @returns The note, or `null` when the link
 * did not resolve in a lenient rule.
 */
function resolveLink(context: RuleContext, link: string, fromPath: string): TFile | null {
	try {
		return resolveNoteFile(
			context.app,
			fromPath,
			link
		);
	} catch (error) {
		return fail(
			context,
			errorMessage(error)
		);
	}
}

/**
 * Resolves the links the creating note holds in one of its own fields.
 * In a lenient rule, a link that names no note is recorded as dropped.
 * @param context The rule being planned.
 * @param field The field name.
 * @returns The linked notes.
 */
function resolveOwn(context: RuleContext, field: string): TFile[] {
	const {
		dropped,
		sourcePath
	} = context;

	return linksIn(
		context,
		field
	).flatMap((link) => {
		const file = resolveLink(
			context,
			link,
			sourcePath
		);
		if (file) {
			return [file];
		}
		dropped.push({
			field,
			link
		});
		return [];
	});
}

/**
 * Returns a link to the creating note. Throws when it holds a `#`.
 * @param context The rule being planned.
 * @returns The value, in a list.
 */
function selfValue(context: RuleContext): string[] {
	const {
		rule,
		source
	} = context;
	const link = toWikilink(source.filename);
	assertNoHash(
		rule.targetField,
		link
	);
	return [link];
}

/**
 * Returns the notes linked from the creating note's fields,
 * each as a bare `[[basename]]`. Throws when a value holds a `#`.
 * @param context The rule being planned.
 * @param fields The fields to read.
 * @returns The values.
 */
function resolveValues(context: RuleContext, fields: string[]): string[] {
	const files = fields.flatMap((field) => resolveOwn(
		context,
		field
	));
	const links = [...new Set(files.map((file) => toWikilink(file.basename)))];
	assertNoHash(
		context.rule.targetField,
		links
	);
	return links;
}

/**
 * Returns a field value without the links a plan dropped from that field.
 * @param field The field name.
 * @param value The field value.
 * @param dropped The dropped links.
 * @returns The value, emptied or shortened.
 */
export function withoutDropped(
	field: string,
	value: FrontmatterValue | undefined,
	dropped: DroppedLink[]
): FrontmatterValue | undefined {
	const links = new Set<unknown>(dropped
		.filter((entry) => entry.field === field)
		.map((entry) => entry.link));
	if (links.size === 0) {
		return value;
	}
	if (Array.isArray(value)) {
		return value.filter((item) => !links.has(item));
	}
	return links.has(value) ? '' : value;
}

/**
 * Removes repeated notes, keeping the first of each.
 * @param files The notes.
 * @returns The notes without repeats.
 */
function uniqueFiles(files: TFile[]): TFile[] {
	return [...new Map(files.map((file) => [
		file.path,
		file
	])).values()];
}
