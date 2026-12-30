/** @file The Create place command. */
import type { App, Command } from 'obsidian';
import { Place } from './assets/Place';
import { PlaceModal } from './assets/PlaceModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/**
 * Builds the Create place command.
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
		classValue: Place.classValue,
		createInstance: (options) => new Place(app, options),
		name: 'Create place',
		openModal: (options) => new PlaceModal(app, options).open(),
		resolveFolder: (target) => Place.resolveFolder(target),
		settings
	});
}