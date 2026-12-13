/** @file Reads a note's cached frontmatter and narrows its values. */

import type { App, TFile } from 'obsidian';

/**
 * Returns whether a value is a plain object.
 * @param value The value.
 * @returns Whether it is a plain object.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Returns a note's cached frontmatter, or an empty object when it has none.
 * @param app The Obsidian app.
 * @param file The note.
 * @returns The frontmatter.
 */
export function readFrontmatter(app: App, file: TFile): Record<string, unknown> {
	const frontmatter: unknown = app.metadataCache.getFileCache(file)?.frontmatter;
	return isRecord(frontmatter) ? frontmatter : {};
}

/**
 * Returns the non-empty strings held by a frontmatter value that is a string or a list of strings.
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
