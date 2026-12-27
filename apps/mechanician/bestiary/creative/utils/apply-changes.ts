/** @file Applies planned changes. */
import type { Change } from '../../../types';

/**
 * Applies changes one at a time, in order. A failure stops the rest.
 * @param changes The changes.
 */
export async function applyChanges(changes: Change[]): Promise<void> {
	for (const change of changes) {
		await change.apply();
	}
}