/** @file Runs a rule list for a note that already exists. */
import type { App } from 'obsidian';
import type {
	AccessionResult,
	AccessionRule,
	ClassInstance
} from '@lvnacy/mechanician-pact';
import { staticSideOf } from './class-static';
import { composeFields } from './compose-fields';
import { notePath } from './note-path';
import { reportSkips, reportTransfers } from './report-skips';
import { AccessionError } from '../accession/AccessionError';
import { applyAccession } from '../accession/apply';
import { planAccession } from '../accession/plan';
import { assertAccessionRules, assertRuleFields } from '../accession/validate-rule';

/**
 * Plans and applies a rule list for a note that already exists.
 * Throws before any push when a strict rule cannot be planned,
 * and after the pass when a push failed.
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
	const keys = Object.keys(composeFields(source, staticSideOf(source)));
	const path = notePath(source);

	const checked = assertAccessionRules(rules, owner);
	assertRuleFields(
		checked,
		keys,
		owner
	);

	const plan = planAccession(
		app,
		source,
		path,
		new Set(keys),
		checked
	);
	const result = await applyAccession(app, plan);
	reportSkips(result);
	reportTransfers(result);
	if (result.failed.length > 0) {
		throw new AccessionError(
			path,
			result.pushed,
			result.failed
		);
	}

	return result;
}