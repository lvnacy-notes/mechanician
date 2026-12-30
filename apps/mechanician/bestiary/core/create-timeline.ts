/** @file The Create timeline command. */
import type { App, Command } from 'obsidian';
import { Timeline } from './assets/Timeline';
import { TimelineModal } from './assets/TimelineModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/**
 * Builds the Create timeline command.
 * @param app The Obsidian app.
 * @param settings The live plugin settings.
 * @returns The command.
 */
export function buildInvokeCommand(
	app: App,
	settings: PluginSettings
): Command {
	return buildEntityCommand({
		app,
		classValue: Timeline.classValue,
		createInstance: (options) => new Timeline(app, options),
		name: 'Create timeline',
		openModal: (options) => new TimelineModal(app, options).open(),
		resolveFolder: (target) => Timeline.resolveFolder(target),
		settings
	});
}