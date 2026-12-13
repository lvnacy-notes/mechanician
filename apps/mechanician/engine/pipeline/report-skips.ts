/** @file Reports the pushes an Accession pass skipped. */

import type { AccessionResult } from '@lvnacy/mechanician-pact';

import { reportNotice } from '../errors/report';

/**
 * Shows one Notice naming the pushes a lenient rule skipped. Does nothing when none were skipped.
 * @param result What the Accession pass did.
 */
export function reportSkips(result: AccessionResult): void {
	if (result.skipped.length === 0) {
		return;
	}
	const reasons = result.skipped.map((skip) => skip.reason).join(' ');
	reportNotice(`Accession skipped ${ result.skipped.length } push(es). ${ reasons }`, result.skipped);
}
