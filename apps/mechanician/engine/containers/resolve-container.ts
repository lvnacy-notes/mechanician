/** @file Finds the container that encloses a folder. */
import {
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import type { Container } from '@lvnacy/mechanician-pact';
import { readFrontmatter } from '../frontmatter/read-frontmatter';

/** The `class` values that make a folder a container. */
const CONTAINER_CLASSES = [
	'library',
	'publication',
	'story'
] as const;

/**
 * Returns the container notes among a folder's direct children: those with a
 * container `class` and `container: true`.
 * @param app The Obsidian app.
 * @param folder The folder.
 * @returns The containers.
 */
export function containersIn(
	app: App,
	folder: TFolder
): Container[] {
	const found: Container[] = [];
	for (const child of folder.children) {
		if (!(child instanceof TFile) || child.extension !== 'md') {
			continue;
		}
		const frontmatter = readFrontmatter(app, child);
		if (frontmatter.container !== true) {
			continue;
		}
		const type = CONTAINER_CLASSES
			.find((value) => value === frontmatter.class);
		if (type) {
			found.push({ note: child, type });
		}
	}
	return found;
}

/**
 * Returns the nearest container at or above a folder. A folder holding two
 * container notes is returned as a conflict.
 * @param app The Obsidian app.
 * @param folder The folder to start from.
 * @returns The result, or `null` outside every container.
 */
export function resolveContainer(
	app: App,
	folder: TFolder | null
): Container | 'conflict' | null {
	for (let current = folder; current; current = current.parent) {
		const [first, second] = containersIn(app, current);
		if (second) {
			return 'conflict';
		}
		if (first) {
			return first;
		}
	}
	return null;
}