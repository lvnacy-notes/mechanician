/** @file Registers Core's commands with the plugin. */
import type { Plugin } from 'obsidian';
import { buildInvokeCommand as buildArtifact } from './create-artifact';
import { buildInvokeCommand as buildBeliefSystem } from './create-belief-system';
import { buildInvokeCommand as buildEvent } from './create-event';
import { buildInvokeCommand as buildImage } from './create-image';
import { buildInvokeCommand as buildOrganization } from './create-organization';
import { buildInvokeCommand as buildPerson } from './create-person';
import { buildInvokeCommand as buildPlace } from './create-place';
import { buildInvokeCommand as buildTimeline } from './create-timeline';
import type { PluginSettings } from '../../types';

/**
 * Adds Core's commands to the plugin.
 * @param plugin The part of the plugin that takes commands.
 * @param settings The live plugin settings.
 */
export function register(
	plugin: Pick<Plugin, 'addCommand' | 'app'>,
	settings: PluginSettings
): void {
	for (const build of [
		buildArtifact,
		buildBeliefSystem,
		buildEvent,
		buildImage,
		buildOrganization,
		buildPerson,
		buildPlace,
		buildTimeline
	]) {
		plugin.addCommand(build(plugin.app, settings));
	}
}