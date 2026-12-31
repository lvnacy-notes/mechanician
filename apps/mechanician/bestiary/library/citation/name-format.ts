/** @file Formats contributor names and page ranges. */
import type { ContributorName } from '@lvnacy/mechanician-pact';

/**
 * Formats a name as "Last, F. M.", with any suffix.
 *
 * @param name - The contributor.
 * @returns The formatted name.
 */
export function formatNameAPA({
	first,
	last,
	suffix
}: ContributorName): string {
	const init = initials(first);
	const base = init ? `${ last }, ${ init }` : last;
	return suffix ? `${ base }, ${ suffix }` : base;
}

/**
 * Formats a name as "Last, First", with any suffix.
 *
 * @param name - The contributor.
 * @returns The formatted name.
 */
export function formatNameInverted({
	first,
	last,
	suffix
}: ContributorName): string {
	const base = first ? `${ last }, ${ first }` : last;
	return suffix ? `${ base }, ${ suffix }` : base;
}

/**
 * Formats a name as "First Last", with any suffix.
 *
 * @param name - The contributor.
 * @returns The formatted name.
 */
export function formatNameNormal({
	first,
	last,
	suffix
}: ContributorName): string {
	const base = first ? `${ first } ${ last }` : last;
	return suffix ? `${ base }, ${ suffix }` : base;
}

/**
 * Joins the parts of a page range with an en dash.
 *
 * @param raw - The range as typed, with one or two hyphens.
 * @returns The range, or the value unchanged when empty.
 */
export function formatPageRange(raw: string): string {
	return raw.replace(/\s*-{1,2}\s*/g, '–');
}

/**
 * Reduces given names to initials.
 *
 * @param firstMiddle - The given names, separated by spaces.
 * @returns The initials, such as "J. M.".
 */
export function initials(firstMiddle: string): string {
	if (!firstMiddle) {
		return '';
	}
	return firstMiddle
		.trim()
		.split(/\s+/)
		.map((part) => part
			.split('-')
			.map((piece) => `${ piece.charAt(0).toUpperCase() }.`)
			.join('-'))
		.join(' ');
}

/**
 * Joins names in normal order into an "A, B, and C" list.
 *
 * @param names - The contributors.
 * @returns The list, empty when there are no names.
 */
export function joinNamesNormal(names: ContributorName[]): string {
	const formatted = names.map(formatNameNormal);
	if (formatted.length <= 1) {
		return formatted[0] ?? '';
	}
	if (formatted.length === 2) {
		return `${ formatted[0] } and ${ formatted[1] }`;
	}
	return `${ formatted.slice(0, -1).join(', ') }, and ${ formatted[formatted.length - 1] }`;
}
