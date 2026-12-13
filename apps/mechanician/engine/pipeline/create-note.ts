/** @file Creates a note from any object that satisfies the instance contract. */

import type { App } from 'obsidian';

import type {
	ClassInstance,
	CreateResult,
	FrontmatterValue,
} from '@lvnacy/mechanician-pact';

import { applyAccession } from '../accession/apply';
import { planAccession } from '../accession/plan';
import { assertAccessionRules } from '../accession/validate-rule';
import { buildFrontmatterBlock } from '../frontmatter/build-frontmatter-block';

import { layoutKeysOf, staticSideOf } from './class-static';
import { notePath } from './note-path';
import { reportSkips } from './report-skips';

/**
 * Creates a note. Plans the class's Accession rules, writes the note, applies the planned pushes, then calls the instance's `postCreate()`. Throws before writing when the path is taken or a strict rule cannot be planned.
 * @param app The Obsidian app.
 * @param instance The note object.
 * @returns The created note and what Accession did.
 */
export async function createNote(app: App, instance: ClassInstance): Promise<CreateResult> {
	const owner = instance.constructor.name;
	const cls = staticSideOf(instance);
	const keys = layoutKeysOf(cls, owner);
	const path = notePath(instance);

	if (app.vault.getAbstractFileByPath(path)) {
		throw new Error(`A file already exists at ${ path }`);
	}

	const rules = assertAccessionRules(cls.accessionRules?.() ?? [], owner);
	const plan = planAccession(
		app,
		instance,
		path,
		new Set(keys),
		rules
	);

	const fields: Record<string, FrontmatterValue | undefined> = {};
	for (const key of keys) {
		fields[key] = instance.fieldValue(key);
	}
	const content = `${ buildFrontmatterBlock(fields) }\n\n${ instance.getBody() }`;

	const file = await app.vault.create(path, content);
	const accession = await applyAccession(
		app,
		plan,
		path
	);
	await instance.postCreate?.(file);
	reportSkips(accession);

	return { file, accession };
}
