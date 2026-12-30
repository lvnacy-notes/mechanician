/** @file The Create person command. */
import type { App, Command } from 'obsidian';
import { Person } from './assets/Person';
import { PersonModal } from './assets/PersonModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/**
 * Builds the Create person command.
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
		classValue: Person.classValue,
		createInstance: (options) => new Person(app, options),
		name: 'Create person',
		openModal: (options) => new PersonModal(app, options).open(),
		resolveFolder: (target) => Person.resolveFolder(target),
		settings
	});
}