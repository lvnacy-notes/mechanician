/**
 * @file Reports the pushes an Accession
 * pass skipped and the fields it transferred.
 */
import type { AccessionResult } from '@lvnacy/mechanician-pact';
import { reportNotice } from '../errors/report';

/**
 * Shows one Notice naming the pushes a lenient
 * rule skipped. Does nothing when none were skipped.
 * @param result What the Accession pass did.
 */
export function reportSkips(result: AccessionResult): void {
	if (result.skipped.length === 0) {
		return;
	}
	const reasons = result.skipped.map((skip) => skip.reason).join(' ');
	reportNotice(
		`Accession skipped ${ result.skipped.length } push(es). ${ reasons }`,
		result.skipped
	);
}

/**
 * Shows one Notice naming each field that moved
 * and the value it held. Does nothing when none moved.
 * @param result What the Accession pass did.
 */
export function reportTransfers(result: AccessionResult): void {
	if (result.transferred.length === 0) {
		return;
	}
	const moves = result.transferred
		.map((move) => `${ move.targetPath } ${ move.targetField }: ${ move.previous } to ${ move.value }.`)
		.join(' ');
	reportNotice(
		`Accession transferred ${ result.transferred.length } field(s). ${ moves }`,
		result.transferred
	);
}