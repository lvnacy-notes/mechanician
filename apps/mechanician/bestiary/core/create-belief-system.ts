/** @file The Create belief system command. */
import type { App, Command } from 'obsidian';
import { BeliefSystem } from './assets/BeliefSystem';
import { BeliefSystemModal } from './assets/BeliefSystemModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/** The values of the required domain group. */
const DOMAINS = ['political', 'religious'];

/**
 * Builds the Create belief system command.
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
		classValue: BeliefSystem.classValue,
		createInstance: (options) => {
			assertDomain(options.category);
			return new BeliefSystem(app, options);
		},
		name: 'Create belief system',
		openModal: (options) => new BeliefSystemModal(app, options).open(),
		resolveFolder: (target) => BeliefSystem.resolveFolder(target),
		settings
	});
}

/**
 * Throws unless the chosen categories include a domain.
 * @param category The chosen categories.
 */
function assertDomain(category: string[]): void {
	if (!category.some((value) => DOMAINS.includes(value))) {
		throw new Error('A belief system needs a domain: political or religious.');
	}
}