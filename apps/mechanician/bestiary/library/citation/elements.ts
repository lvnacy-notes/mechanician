/** @file Normalizes the edition, page, and date elements of a citation. */
import { formatPageRange } from './name-format';

/**
 * Labels an edition once, however it was typed.
 *
 * @param raw - The edition as typed.
 * @returns The label, such as "2nd ed.".
 */
export function editionLabel(raw: string | undefined): string {
	const edition = raw?.replace(/\s*(edition|ed\.?)$/i, '');
	return edition ? `${ edition } ed.` : '';
}

/**
 * Reads a YYYY-MM-DD date.
 *
 * @param raw - The date as typed.
 * @returns The parts with a zero-based month, or undefined.
 */
export function isoDate(raw: string | undefined): {
	day: number;
	month: number;
	year: string;
} | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw ?? '');
	const month = Number(match?.[2]);
	if (!match || month < 1 || month > 12) {
		return undefined;
	}
	return {
		day: Number(match[3]),
		month: month - 1,
		year: match[1] ?? ''
	};
}

/**
 * Labels a page or page range.
 *
 * @param raw - The pages as typed.
 * @returns The label, such as "pp. 1–9".
 */
export function pageLabel(raw: string | undefined): string {
	if (!raw) {
		return '';
	}
	const pages = formatPageRange(raw);
	return /[–,]/.test(pages) ? `pp. ${ pages }` : `p. ${ pages }`;
}
