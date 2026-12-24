/** @file Performs the pushes of an Accession plan. */
import type { App } from 'obsidian';
import type {
	AccessionPush,
	AccessionResult,
	AccessionSkip,
	AccessionTransfer,
	FailedPush,
} from '@lvnacy/mechanician-pact';
import { errorMessage } from '../errors/report';
import {
	mergeLinkIntoFrontmatterArray,
	removeLinkFromFrontmatterArray,
	setLinkInFrontmatter,
	transferLinkInFrontmatter,
} from '../frontmatter/merge-link';
import { resolveNoteFile } from '../resolution/resolve-note-file';
import type {
	AccessionPlan,
	PlannedPush,
	PushResult,
} from '../../types';

/**
 * Performs every planned push. A `'one'` field found holding something else
 * is a failure for a strict rule and a skip for a lenient one. A failed push
 * is recorded in the result and the pass continues.
 * @param app The Obsidian app.
 * @param plan The plan.
 * @returns What the pass did.
 */
export async function applyAccession(app: App, plan: AccessionPlan): Promise<AccessionResult> {
	const pushed: AccessionPush[] = [];
	const unchanged: AccessionPush[] = [];
	const failed: FailedPush[] = [];
	const transferred: AccessionTransfer[] = [];
	const skipped: AccessionSkip[] = [...plan.skipped];

	for (const planned of plan.pushes) {
		const push: AccessionPush = {
			targetPath: planned.target.path,
			targetField: planned.targetField,
			value: planned.value,
		};

		try {
			const { outcome, previous } = await performPush(app, planned);
			if (outcome === 'transferred' && previous !== undefined) {
				pushed.push(push);
				transferred.push({
					targetPath: push.targetPath,
					targetField: push.targetField,
					previous,
					value: push.value,
				});
				const reason = await release(
					app,
					planned,
					previous
				);
				if (reason !== null) {
					failed.push({ push, reason });
				}
			} else if (outcome === 'added') {
				pushed.push(push);
			} else if (outcome === 'unchanged') {
				unchanged.push(push);
			} else {
				const reason = `"${ planned.targetField }" in ${ planned.target.basename } already holds something else.`;
				if (planned.strict) {
					failed.push({ push, reason });
				} else {
					skipped.push({
						ruleId: planned.ruleId,
						reason: `Accession rule "${ planned.ruleId }": ${ reason }`,
					});
				}
			}
		} catch (error) {
			failed.push({ push, reason: errorMessage(error) });
		}
	}

	return {
		failed,
		pushed,
		unchanged,
		skipped,
		transferred,
	};
}

/**
 * Performs one push according to its cardinality and conflict behavior.
 * @param app The Obsidian app.
 * @param planned The push.
 * @returns What happened to the field, and the replaced value after a
 * transfer.
 */
async function performPush(
	app: App,
	planned: PlannedPush
): Promise<PushResult> {
	const {
		cardinality,
		onConflict,
		target,
		targetField,
		value,
	} = planned;

	if (onConflict) {
		return transferLinkInFrontmatter(
			app,
			target,
			targetField,
			value,
			onConflict.recordIn,
			(previous) => namesNote(
				app,
				target.path,
				previous
			)
		);
	}
	if (cardinality === 'one') {
		const outcome = await setLinkInFrontmatter(
			app,
			target,
			targetField,
			value
		);
		return { outcome };
	}
	const added = await mergeLinkIntoFrontmatterArray(
		app,
		target,
		targetField,
		value
	);
	return { outcome: added ? 'added' : 'unchanged' };
}

/**
 * Returns whether a value is a wikilink that resolves to a note.
 * @param app The Obsidian app.
 * @param sourcePath The path of the note that holds the value.
 * @param value The value.
 * @returns Whether it names a note.
 */
function namesNote(app: App, sourcePath: string, value: string): boolean {
	try {
		resolveNoteFile(
			app,
			sourcePath,
			value
		);
		return true;
	} catch {
		return false;
	}
}

/**
 * Removes the target's link from the note that held it before a transfer. Does
 * nothing when the previous value does not resolve to a note.
 * @param app The Obsidian app.
 * @param planned The push that transferred the target.
 * @param previous The value the target field held.
 * @returns Why the removal failed, or `null` when nothing went wrong.
 */
async function release(
	app: App,
	planned: PlannedPush,
	previous: string
): Promise<string | null> {
	const {
		onConflict,
		target
	} = planned;
	if (!onConflict) {
		return null;
	}

	let former;
	try {
		former = resolveNoteFile(
			app,
			target.path,
			previous
		);
	} catch {
		return null;
	}

	try {
		await removeLinkFromFrontmatterArray(
			app,
			former,
			onConflict.releaseFrom,
			target.basename
		);
	} catch (error) {
		return `${ target.basename } was transferred, but not removed from ${ former.basename }: ${ errorMessage(error) }`;
	}
	return null;
}