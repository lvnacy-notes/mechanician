/** @file Resolves the links of a citation to note titles. */
import type { App } from 'obsidian';

import { resolveNoteFile } from '../../../engine';

/**
 * Returns the title of a linked note.
 *
 * @param app - The Obsidian app.
 * @param sourcePath - The path of the note that contains the link.
 * @param rawLink - The wikilink.
 * @returns The linked note's basename.
 */
export function resolveNoteTitle(
	app: App,
	sourcePath: string,
	rawLink: string
): string {
	return resolveNoteFile(
		app,
		sourcePath,
		rawLink
	).basename;
}

/**
 * Returns the titles of the linked notes.
 *
 * @param app - The Obsidian app.
 * @param sourcePath - The path of the note that contains the links.
 * @param rawLinks - The wikilinks.
 * @returns The titles in order.
 */
export function resolveNoteTitles(
	app: App,
	sourcePath: string,
	rawLinks: string[] = []
): string[] {
	return rawLinks.map((rawLink) => resolveNoteTitle(
		app,
		sourcePath,
		rawLink
	));
}

/**
 * Returns the title of a value that may be a wikilink or plain text.
 *
 * @param app - The Obsidian app.
 * @param sourcePath - The path of the note that contains the value.
 * @param raw - The value.
 * @returns The linked note's title, or the text unchanged.
 */
export function resolveOptionalNoteTitle(
	app: App,
	sourcePath: string,
	raw: string
): string {
	const trimmed = raw.trim();
	return trimmed.startsWith('[[') && trimmed.endsWith(']]')
		? resolveNoteTitle(
			app,
			sourcePath,
			trimmed
		)
		: raw;
}
