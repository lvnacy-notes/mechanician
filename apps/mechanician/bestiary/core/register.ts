/** @file Registers Core's commands and the folder menu with the plugin. */
import type { Plugin } from 'obsidian';
import { buildInvokeCommand } from './command-create-image';
import { buildFolderMenu } from './jigs/folder-menu';
import type { FolderMenuEntry } from '../../types';

/**
 * Adds Core's commands to the plugin, and the folder menu that holds every
 * module's entries.
 * @param plugin The part of the plugin that takes commands and events.
 * @param entries The folder menu entries of the other modules.
 */
export function register(
	plugin: Pick<Plugin, 'addCommand' | 'app' | 'registerEvent'>,
	entries: FolderMenuEntry[]
): void {
	plugin.addCommand(buildInvokeCommand(plugin.app));
	const folderMenu = buildFolderMenu(entries);
	plugin.registerEvent(plugin.app.workspace.on('file-menu', folderMenu));
}