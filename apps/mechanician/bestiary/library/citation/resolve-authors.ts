/** @file Resolves contributor links to the name parts of their Author notes. */
import type { App } from 'obsidian';
import type { ContributorName } from '@lvnacy/mechanician-pact';

import { readFrontmatter, resolveNoteFile } from '../../../engine';

/**
 * Reads the name parts of a linked Author note.
 *
 * @param app - The Obsidian app.
 * @param sourcePath - The path of the note that contains the link.
 * @param rawLink - The wikilink.
 * @returns The name parts.
 */
export function resolveAuthor(
	app: App,
	sourcePath: string,
	rawLink: string
): ContributorName {
	const frontmatter = readFrontmatter(app, resolveNoteFile(
		app,
		sourcePath,
		rawLink
	));
	const read = (key: string): string => {
		const value = frontmatter[key];
		return typeof value === 'string' ? value : '';
	};

	return {
		first: read('first-name'),
		last: read('last-name'),
		prefix: read('prefix'),
		suffix: read('suffix')
	};
}

/**
 * Reads the name parts of each linked Author note.
 *
 * @param app - The Obsidian app.
 * @param sourcePath - The path of the note that contains the links.
 * @param rawLinks - The wikilinks.
 * @returns The names in order.
 */
export function resolveAuthors(
	app: App,
	sourcePath: string,
	rawLinks: string[] = []
): ContributorName[] {
	return rawLinks.map((rawLink) => resolveAuthor(
		app,
		sourcePath,
		rawLink
	));
}
