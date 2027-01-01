/** @file Registers Creative's commands and hands over its menu entries. */
import type { Plugin } from 'obsidian';
import { buildInvokeCommand as buildManuscript } from './command-create-manuscript';
import { buildInvokeCommand as buildScene } from './command-create-scene';
import { buildInvokeCommand as buildSceneTemplates } from './command-create-scene-templates';
import { buildInvokeCommand as buildStory } from './command-create-story';
import { buildMenuEntry as buildStoryEntry } from './menu-create-story';
import type { FolderMenuEntry, PluginSettings } from '../../types';

/**
 * Adds Creative's commands to the plugin.
 * @param plugin The part of the plugin that takes commands.
 * @param settings The live plugin settings.
 * @returns Creative's folder menu entries.
 */
export function register(
	plugin: Pick<Plugin, 'addCommand' | 'app'>,
	settings: PluginSettings
): FolderMenuEntry[] {
	for (const build of [
		buildManuscript,
		buildScene,
		buildSceneTemplates,
		buildStory
	]) {
		plugin.addCommand(build(plugin.app, settings));
	}
	return [buildStoryEntry(plugin.app, settings)];
}