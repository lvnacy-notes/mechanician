/** @file The Create story command, which also repairs an existing story. */
import type { App, Command } from 'obsidian';
import { runCreateStory } from './jigs/run-create-story';
import {
	isOperationalVisible,
	isScaffoldVisible,
	reportError,
	resolveContainer
} from '../../engine';
import type { PluginSettings } from '../../types';

const COMMAND_ID = 'creative-create-story';

/**
 * Builds the Create story command.
 * @param app The Obsidian app.
 * @param settings The live plugin settings.
 * @returns The command.
 */
export function buildInvokeCommand(
	app: App,
	settings: PluginSettings
): Command {
	return {
		id: COMMAND_ID,
		name: 'Create story',
		checkCallback: (checking) => {
			const visible = settings.modules.creative
				&& (isScaffoldVisible(app, 'story') || isOperationalVisible(app, 'story'));
			if (visible && !checking) {
				start(app, settings).catch((error: unknown) => reportError(COMMAND_ID, error));
			}
			return visible;
		}
	};
}

/**
 * Repairs the nearest enclosing story, or creates one in the active folder.
 * @param app The Obsidian app.
 * @param settings The plugin settings.
 */
async function start(
	app: App,
	settings: PluginSettings
): Promise<void> {
	const active = app.workspace.getActiveFile()?.parent ?? null;
	const container = resolveContainer(app, active);
	if (container === 'conflict') {
		throw new Error('A folder can hold only one container note.');
	}
	const storyNote = container?.type === 'story' ? container.note : null;
	await runCreateStory({
		app,
		settings,
		folder: storyNote ? storyNote.parent : active,
		storyNote
	});
}