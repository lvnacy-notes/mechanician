/** @file Decides where container commands are visible and may run. */
import type { App } from 'obsidian';
import type { ContainerType } from '@lvnacy/mechanician-pact';
import { containersIn, resolveContainer } from './resolve-container';

/**
 * Returns whether an operational command is visible. A conflict stays visible
 * so that running the command explains it.
 * @param app The Obsidian app.
 * @param type The container type of the command.
 * @returns Whether it is visible.
 */
export function isOperationalVisible(
	app: App,
	type: ContainerType
): boolean {
	const result = resolveContainer(app, app.workspace.getActiveFile()?.parent ?? null);
	return result === 'conflict' || result?.type === type;
}

/**
 * Returns whether a scaffold command is visible: the active note's folder
 * holds no container note, and the nearest container is of another type.
 * @param app The Obsidian app.
 * @param type The container type the command scaffolds.
 * @returns Whether it is visible.
 */
export function isScaffoldVisible(
	app: App,
	type: ContainerType
): boolean {
	const folder = app.workspace.getActiveFile()?.parent;
	if (!folder || containersIn(app, folder).length > 0) {
		return false;
	}
	const result = resolveContainer(app, folder);
	return result !== 'conflict' && result?.type !== type;
}