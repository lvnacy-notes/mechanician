/** @file Runs a rule list for a note that already exists. */

import type { App } from 'obsidian';

import type {
	AccessionResult,
	AccessionRule,
	ClassInstance,
} from '@lvnacy/mechanician-pact';

import { applyAccession } from '../accession/apply';
import { planAccession } from '../accession/plan';
import { assertAccessionRules } from '../accession/validate-rule';

import { layoutKeysOf, staticSideOf } from './class-static';
import { notePath } from './note-path';
import { reportSkips } from './report-skips';

/**
 * Plans and applies a rule list for a note that already exists. Throws before any push when a strict rule cannot be planned.
 * @param app The Obsidian app.
 * @param source The note object.
 * @param rules The rules to run.
 * @returns What the pass did.
 */
export async function runAccession(
	app: App,
	source: ClassInstance,
	rules: AccessionRule[]
): Promise<AccessionResult> {
	const owner = source.constructor.name;
	const keys = layoutKeysOf(staticSideOf(source), owner);
	const path = notePath(source);

	const plan = planAccession(
		app,
		source,
		path,
		new Set(keys),
		assertAccessionRules(rules, owner)
	);
	const result = await applyAccession(
		app,
		plan,
		path
	);
	reportSkips(result);

	return result;
}
