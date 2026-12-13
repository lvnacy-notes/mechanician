/** @file Performs the pushes of an Accession plan. */

import type { App } from 'obsidian';

import type {
	AccessionPush,
	AccessionResult,
	FailedPush,
} from '@lvnacy/mechanician-pact';

import { errorMessage } from '../errors/report';
import { mergeLinkIntoFrontmatterArray } from '../frontmatter/merge-link';

import { AccessionError } from './AccessionError';

import type { AccessionPlan } from '../../types';

/**
 * Performs every planned push. A failed push is recorded and the pass continues; when every push has been attempted, any failure throws one aggregate error.
 * @param app The Obsidian app.
 * @param plan The plan.
 * @param sourcePath The path of the creating note.
 * @returns What the pass did.
 */
export async function applyAccession(
	app: App,
	plan: AccessionPlan,
	sourcePath: string
): Promise<AccessionResult> {
	const pushed: AccessionPush[] = [];
	const unchanged: AccessionPush[] = [];
	const failed: FailedPush[] = [];

	for (const planned of plan.pushes) {
		const push: AccessionPush = {
			targetPath: planned.target.path,
			targetField: planned.targetField,
			value: planned.value,
		};

		try {
			const added = await mergeLinkIntoFrontmatterArray(
				app,
				planned.target,
				planned.targetField,
				planned.value
			);
			(added ? pushed : unchanged).push(push);
		} catch (error) {
			failed.push({ push, reason: errorMessage(error) });
		}
	}

	if (failed.length > 0) {
		throw new AccessionError(
			sourcePath,
			pushed,
			failed
		);
	}

	return {
		pushed,
		unchanged,
		skipped: plan.skipped,
	};
}
