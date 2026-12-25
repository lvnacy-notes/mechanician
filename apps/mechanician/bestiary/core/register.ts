/** @file Registers Core's commands with the plugin. */
import type { Plugin } from 'obsidian';
import { buildInvokeCommand } from './command-create-image';

/**
 * Adds Core's commands to the plugin.
 * @param plugin The part of the plugin that takes commands.
 */
export function register(plugin: Pick<Plugin, 'addCommand' | 'app'>): void {
	plugin.addCommand(buildInvokeCommand(plugin.app));
}