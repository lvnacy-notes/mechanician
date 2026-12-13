/** @file Appends a link to a frontmatter list unless the same note is already listed. */

import type { App, TFile } from 'obsidian';

import { noteIdentity } from './note-identity';

/**
 * Appends a link to a frontmatter list unless an entry for the same note is already there. Throws when the field exists and is not a list.
 * @param app The Obsidian app.
 * @param file The note whose frontmatter is changed.
 * @param key The list field.
 * @param link The wikilink to append.
 * @returns Whether the link was appended.
 */
export async function mergeLinkIntoFrontmatterArray(
	app: App,
	file: TFile,
	key: string,
	link: string
): Promise<boolean> {
	let added = false;

	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		const current = frontmatter[key];
		if (current !== undefined && current !== null && !Array.isArray(current)) {
			throw new Error(`The field "${ key }" in ${ file.path } is not a list.`);
		}

		const entries: unknown[] = Array.isArray(current) ? current : [];
		const identity = noteIdentity(link);
		const present = entries.some((entry) => typeof entry === 'string' && noteIdentity(entry) === identity);
		if (present) {
			return;
		}

		entries.push(link);
		frontmatter[key] = entries;
		added = true;
	});

	return added;
}
