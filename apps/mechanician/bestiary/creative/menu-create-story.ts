/** @file The Create story item of a folder's context menu. */
import type { App, TFolder } from 'obsidian';
import { runCreateStory } from './jigs/run-create-story';
import { containersIn, reportError } from '../../engine';
import type { FolderMenuEntry, PluginSettings } from '../../types';

const CONTEXT = 'creative-create-story';

/**
 * Builds the Create story entry of the folder menu. Only the folder's direct
 * children decide: a folder holding another type of container is offered
 * nothing.
 * @param app The Obsidian app.
 * @param settings The live plugin settings.
 * @returns The entry.
 */
export function buildMenuEntry(
	app: App,
	settings: PluginSettings
): FolderMenuEntry {
	return (folder) => {
		if (!settings.modules.creative) {
			return null;
		}
		const [first, second] = containersIn(app, folder);
		if (!second && first && first.type !== 'story') {
			return null;
		}
		return {
			title: 'Create story',
			icon: 'book-open',
			onClick: () => {
				start({
					app,
					settings,
					folder
				}).catch((error: unknown) => reportError(CONTEXT, error));
			}
		};
	};
}

/**
 * Creates a story in a folder, or repairs the one it holds. Throws when the
 * folder holds two container notes.
 * @param request The app, settings, and folder.
 */
async function start(request: {
	app: App;
	settings: PluginSettings;
	folder: TFolder;
}): Promise<void> {
	const { app, folder } = request;
	const [first, second] = containersIn(app, folder);
	if (second) {
		throw new Error('A folder can hold only one container note.');
	}
	await runCreateStory({ ...request, storyNote: first?.note ?? null });
}