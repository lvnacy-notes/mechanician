/** @file The Create event command. */
import type { App, Command } from 'obsidian';
import { Event } from './assets/Event';
import { EventModal } from './assets/EventModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/**
 * Builds the Create event command.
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
		classValue: Event.classValue,
		createInstance: (options) => new Event(app, options),
		name: 'Create event',
		openModal: (options) => new EventModal(app, options).open(),
		resolveFolder: (target) => Event.resolveFolder(target),
		settings
	});
}