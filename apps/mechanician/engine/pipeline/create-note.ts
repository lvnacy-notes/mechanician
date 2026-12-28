/**
 * @file Creates a note from any object that satisfies the instance contract.
 * */
import type { App } from 'obsidian';
import type {
	ClassInstance,
	CreateResult,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { staticSideOf } from './class-static';
import { composeFields } from './compose-fields';
import { notePath } from './note-path';
import { reportSkips, reportTransfers } from './report-skips';
import { AccessionError } from '../accession/AccessionError';
import { applyAccession } from '../accession/apply';
import { planAccession, withoutDropped } from '../accession/plan';
import { assertAccessionRules, assertRuleFields } from '../accession/validate-rule';
import { markNoteCreated } from '../errors/note-created';
import { reportError } from '../errors/report';
import { buildFrontmatterBlock } from '../frontmatter/build-frontmatter-block';
import { rememberFrontmatter } from '../frontmatter/read-frontmatter';
import type { ClassRegistry } from '../registry/ClassRegistry';

/**
 * Creates a note. Checks the class's layout against its orthodox parent, plans
 * the class's Accession rules, writes the note without the links a lenient rule
 * dropped, applies the planned pushes, reports any that failed, then calls the
 * instance's `postCreate()`. Throws before writing when the layout drops a
 * parent's name, the path is taken, or a strict rule cannot be planned.
 * @param app The Obsidian app.
 * @param instance The note object.
 * @param registry The registry holding the orthodox classes.
 * @returns The created note and what Accession did.
 */
export async function createNote(
	app: App,
	instance: ClassInstance,
	registry: ClassRegistry
): Promise<CreateResult> {
	const owner = instance.constructor.name;
	const cls = staticSideOf(instance);
	registry.assertOrthodoxLayout(cls as typeof cls & { readonly name: string });
	const path = notePath(instance);

	if (app.vault.getAbstractFileByPath(path)) {
		throw new Error(`A file already exists at ${ path }`);
	}

	const composed = composeFields(instance, cls);
	const keys = Object.keys(composed);
	const rules = assertAccessionRules(cls.accessionRules?.() ?? [], owner);
	assertRuleFields(
		rules,
		keys,
		owner
	);
	const plan = planAccession(
		app,
		instance,
		path,
		new Set(keys),
		rules
	);

	const fields: Record<string, FrontmatterValue | undefined> = {};
	for (const key of keys) {
		fields[key] = withoutDropped(
			key,
			composed[key],
			plan.dropped
		);
	}
	const content = `${ buildFrontmatterBlock(fields) }\n\n${ instance.getBody() }`;

	const file = await app.vault.create(path, content);
	rememberFrontmatter(file, fields);
	let accession;
	try {
		accession = await applyAccession(app, plan);
		reportSkips(accession);
		reportTransfers(accession);
		if (accession.failed.length > 0) {
			reportError('Accession', new AccessionError(
				path,
				accession.pushed,
				accession.failed
			));
		}
		await instance.postCreate?.(file);
	} catch (error) {
		throw markNoteCreated(error);
	}

	return { file, accession };
}