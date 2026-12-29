/** @file Registers Creative's commands with the plugin. */
import type { Plugin } from 'obsidian';
import { buildInvokeCommand as buildManuscript } from './create-manuscript';
import { buildInvokeCommand as buildScene } from './create-scene';
import { buildInvokeCommand as buildSceneTemplates } from './create-scene-templates';
import { buildInvokeCommand as buildStory } from './create-story';
import type { PluginSettings } from '../../types';

/**
 * Adds Creative's commands to the plugin.
 * @param plugin The part of the plugin that takes commands.
 * @param settings The live plugin settings.
 */
export function register(
	plugin: Pick<Plugin, 'addCommand' | 'app'>,
	settings: PluginSettings
): void {
	for (const build of [
		buildManuscript,
		buildScene,
		buildSceneTemplates,
		buildStory
	]) {
		plugin.addCommand(build(plugin.app, settings));
	}
}