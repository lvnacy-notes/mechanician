/** @file Reads the periodical data an Article takes from its Collection. */
import type { App } from 'obsidian';
import type { CollectionFields } from '@lvnacy/mechanician-pact';

import { readFrontmatter, resolveNoteFile } from '../../../engine';
import { resolveNoteTitle } from './resolve-titles';

/**
 * Reads the periodical title, volume, and issue of a linked Collection.
 * Missing values are empty. Throws when either link does not resolve.
 *
 * @param app - The Obsidian app.
 * @param sourcePath - The path of the note that contains the link.
 * @param rawLink - The wikilink to the Collection.
 * @returns The periodical data.
 */
export function resolveCollectionFields(
	app: App,
	sourcePath: string,
	rawLink: string
): CollectionFields {
	const file = resolveNoteFile(
		app,
		sourcePath,
		rawLink
	);
	const frontmatter = readFrontmatter(app, file);
	const { periodical } = frontmatter;
	const read = (key: string): string => {
		const value = frontmatter[key];
		return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
	};

	return {
		issue: read('issue'),
		periodical: typeof periodical === 'string' && periodical
			? resolveNoteTitle(
				app,
				file.path,
				periodical
			)
			: '',
		volume: read('volume')
	};
}
