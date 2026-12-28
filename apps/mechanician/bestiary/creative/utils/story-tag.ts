/** @file Derives a story's tag from its title. */

/**
 * Returns the title as a tag: lowercase, hyphenated, holding only letters,
 * numbers, underscores, and hyphens. Throws when nothing but digits, or nothing
 * at all, is left, since neither is a tag.
 * @param title The story title.
 * @returns The tag, without `#`.
 */
export function toStoryTag(title: string): string {
	const tag = title
		.toLowerCase()
		.replace(/\s+/g, '-')
		.replace(/[^\p{L}\p{M}\p{N}_-]/gu, '')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');
	if (/^\p{N}*$/u.test(tag)) {
		throw new Error(`The title "${ title }" does not make a valid tag.`);
	}
	return tag;
}