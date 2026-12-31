/** @file Finds the library note that governs a folder. */
import type { App, TFile } from 'obsidian';

import { resolveContainer } from '../../../engine';

/**
 * Returns the note of the nearest container when it is a library.
 *
 * @param app - The Obsidian app.
 * @param folder - The path of the folder to start from.
 * @returns The library note.
 */
export function resolveLibraryNote(
	app: App,
	folder: string
): TFile {
	const start = folder === '' || folder === '/'
		? app.vault.getRoot()
		: app.vault.getFolderByPath(folder) ?? app.vault.getFolderByPath(folder.replace(
			/\/[^/]*$/,
			''
		));
	const container = resolveContainer(app, start);
	if (container === 'conflict' || container?.type !== 'library') {
		throw new Error(`"${ folder }" is not inside a library.`);
	}
	return container.note;
}
