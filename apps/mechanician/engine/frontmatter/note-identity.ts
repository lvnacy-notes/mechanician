/**
 * @file Reduces a wikilink to the note it
 * names and formats a basename as a wikilink.
 */

/**
 * Returns the note basename a wikilink points at, with its alias,
 * heading or block reference, and folder path removed.
 * @param link The wikilink.
 * @returns The basename.
 */
export function noteIdentity(link: string): string {
	const inner = link.trim().replace(
		/^\[\[/,
		''
	).replace(
		/\]\]$/,
		''
	);
	const [target = ''] = inner.split('|');
	const [withoutSubpath = ''] = target.split('#');
	const segments = withoutSubpath.split('/');
	return (segments[segments.length - 1] ?? '').trim();
}

/**
 * Formats a basename as a wikilink.
 * @param basename The note basename.
 * @returns The wikilink.
 */
export function toWikilink(basename: string): string {
	return `[[${ basename }]]`;
}
