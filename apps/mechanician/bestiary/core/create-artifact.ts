/** @file The Create artifact command. */
import type { App, Command } from 'obsidian';
import { Artifact } from './assets/Artifact';
import { ArtifactModal } from './assets/ArtifactModal';
import { buildEntityCommand } from './jigs/entity-command';
import type { PluginSettings } from '../../types';

/**
 * Builds the Create artifact command.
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
		classValue: Artifact.classValue,
		createInstance: (options) => new Artifact(app, options),
		name: 'Create artifact',
		openModal: (options) => new ArtifactModal(app, options).open(),
		resolveFolder: (target) => Artifact.resolveFolder(target),
		settings
	});
}