/** @file The Create organization command. */
import type { App, Command } from 'obsidian';
import { Organization } from './assets/Organization';
import { OrganizationModal } from './assets/OrganizationModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/**
 * Builds the Create organization command.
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
		classValue: Organization.classValue,
		createInstance: (options) => new Organization(app, options),
		name: 'Create organization',
		openModal: (options) => new OrganizationModal(app, options).open(),
		resolveFolder: (target) => Organization.resolveFolder(target),
		settings
	});
}