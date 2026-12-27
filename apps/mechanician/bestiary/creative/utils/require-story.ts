/** @file Finds the story enclosing the active file. */
import type { App, TFile } from 'obsidian';
import { resolveContainer } from '../../../engine';

/**
 * Returns the note of the story enclosing the active file. Throws when there is
 * none or a folder holds two container notes.
 * @param app The Obsidian app.
 * @returns The story note.
 */
export function requireStory(app: App): TFile {
	const container = resolveContainer(app, app.workspace.getActiveFile()?.parent ?? null);
	if (container === 'conflict') {
		throw new Error('A folder can hold only one container note.');
	}
	if (container?.type !== 'story') {
		throw new Error('This command runs inside a story.');
	}
	return container.note;
}