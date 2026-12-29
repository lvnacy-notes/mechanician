/** @file Checks a value that holds either free text or a wikilink. */
import type { App } from 'obsidian';
import { resolveNoteFile } from './resolve-note-file';

/**
 * Throws when a value written as a wikilink does not resolve to a note. A
 * value counts as a wikilink when it starts with `[[` and ends with `]]`. Any
 * other value is free text and passes.
 * @param app The Obsidian app.
 * @param sourcePath The path of the note that holds the value.
 * @param value The free text or wikilink.
 */
export function assertLinkResolves(
	app: App,
	sourcePath: string,
	value: string
): void {
	const trimmed = value.trim();
	if (trimmed.startsWith('[[') && trimmed.endsWith(']]')) {
		resolveNoteFile(
			app,
			sourcePath,
			trimmed
		);
	}
}
