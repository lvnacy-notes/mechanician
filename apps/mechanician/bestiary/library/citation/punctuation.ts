/** @file Ends and joins the segments of a citation. */

/**
 * Joins segments as sentences, skipping empty ones.
 *
 * @param segments - The segments in order.
 * @returns The joined sentences.
 */
export function joinSentences(segments: (string | null | undefined)[]): string {
	return segments
		.map((segment) => sentence(segment))
		.filter(Boolean)
		.join(' ');
}

/**
 * Sets a title in quotation marks with its closing punctuation inside.
 *
 * @param title - The title.
 * @returns The quoted title, empty when there is no title.
 */
export function quoteTitle(title: string): string {
	return title ? `"${ sentence(title) }"` : '';
}

/**
 * Ends a segment with a period unless it already ends a sentence.
 *
 * @param segment - The segment.
 * @returns The sentence, empty when there is no segment.
 */
export function sentence(segment: string | null | undefined): string {
	if (!segment) {
		return '';
	}
	return /[.?!][*"]*$/.test(segment) ? segment : `${ segment }.`;
}

/**
 * Marks a title as italic in Markdown.
 *
 * @param text - The text.
 * @returns The italic text, empty when there is none.
 */
export function italic(text: string | undefined): string {
	return text ? `*${ text }*` : '';
}
