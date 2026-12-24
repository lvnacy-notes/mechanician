/** @file Reads a note's cached frontmatter and narrows its values. */

import type {
	App,
	TFile
} from 'obsidian';

/**
 * Returns whether a value is a plain object.
 * @param value The value.
 * @returns Whether it is a plain object.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * The frontmatter of notes the engine wrote,
 * used until Obsidian's cache has them.
 */
const written = new WeakMap<
	TFile,
	Record<
		string,
		unknown
	>
>();

/**
 * Keeps a newly written note's fields so they
 * can be read before Obsidian indexes the note.
 * @param file The note.
 * @param fields The fields written to it.
 */
export function rememberFrontmatter(file: TFile, fields: Record<string, unknown>): void {
	written.set(
		file,
		fields
	);
}

/**
 * Returns a note's cached frontmatter. A note the engine wrote that is not yet
 * cached returns the written fields, and any other returns an empty object.
 * @param app The Obsidian app.
 * @param file The note.
 * @returns The frontmatter.
 */
export function readFrontmatter(
	app: App,
	file: TFile
): Record<string, unknown> {
	const frontmatter: unknown = app.metadataCache
		.getFileCache(file)?.frontmatter ?? written.get(file);
	return isRecord(frontmatter) ? frontmatter : {};
}

/**
 * Returns the non-empty strings held by a frontmatter
 * value that is a string or a list of strings.
 * @param value The frontmatter value.
 * @returns The strings.
 */
export function toLinkList(value: unknown): string[] {
	if (typeof value === 'string') {
		return value.trim() === '' ? [] : [value];
	}
	if (Array.isArray(value)) {
		return value.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
	}
	return [];
}