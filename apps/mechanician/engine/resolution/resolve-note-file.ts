/** @file Resolves a wikilink to the note it points at. */
import { parseLinktext } from 'obsidian';
import type {
	App,
	TFile
} from 'obsidian';

/**
 * Resolves a wikilink to the note it points at,
 * relative to the note that contains the link.
 * Throws when the link is not a wikilink or does not resolve.
 * @param app The Obsidian app.
 * @param sourcePath The path of the note that contains the link.
 * @param rawLink The wikilink.
 * @returns The note.
 */
export function resolveNoteFile(app: App, sourcePath: string, rawLink: string): TFile {
	const trimmed = rawLink.trim();
	if (!trimmed.startsWith('[[') || !trimmed.endsWith(']]')) {
		throw new Error(`"${ rawLink }" is not a wikilink.`);
	}

	const [linktext = ''] = trimmed.slice(
		2,
		-2
	).split('|');
	const { path } = parseLinktext(linktext.trim());
	const file = path === '' ? null : app.metadataCache.getFirstLinkpathDest(
		path,
		sourcePath
	);
	if (!file) {
		throw new Error(`Cannot resolve ${ rawLink } from ${ sourcePath }.`);
	}
	return file;
}
