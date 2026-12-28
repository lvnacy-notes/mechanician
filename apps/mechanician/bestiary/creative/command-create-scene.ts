/** @file The Create scene command. */
import type { App, Command } from 'obsidian';
import { Scene } from './assets/Scene';
import { SceneModal } from './assets/SceneModal';
import { loadCreativeSchema } from './utils/creative-schema';
import { manuscriptDefaults } from './utils/manuscript-defaults';
import { getStoryStages } from './utils/story-stages';
import {
	markNoteCreated,
	readFrontmatter,
	reportError,
	resolveContainer
} from '../../engine';
import type { PluginSettings } from '../../types';

const COMMAND_ID = 'creative-create-scene';

/**
 * Builds the Create scene command.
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
		name: 'Create scene',
		checkCallback: (checking) => {
			const visible = settings.modules.creative;
			if (visible && !checking) {
				openSceneModal(app, settings)
					.catch((error: unknown) => reportError(COMMAND_ID, error));
			}
			return visible;
		}
	};
}

/**
 * Opens the scene modal, with the schema and stages of the enclosing story when
 * there is one.
 * @param app The Obsidian app.
 * @param settings The plugin settings.
 */
async function openSceneModal(
	app: App,
	settings: PluginSettings
): Promise<void> {
	const container = resolveContainer(app, app.workspace.getActiveFile()?.parent ?? null);
	const storyNote = container !== 'conflict' && container?.type === 'story' ? container.note : null;
	const folder = await Scene.resolveFolder(app);
	const { scene: schema } = await loadCreativeSchema({
		app,
		folder: storyNote?.parent ?? null,
		vaultSchemaPath: settings.vaultSchemaPath
	});

	new SceneModal(app, {
		defaults: manuscriptDefaults(app, app.workspace.getActiveFile()?.parent ?? null),
		schema,
		stages: storyNote ? getStoryStages(readFrontmatter(app, storyNote)) : [],
		onSubmit: async (result) => {
			const file = await new Scene(app, {
				...result,
				folder,
				schema
			}).create();
			try {
				await app.workspace.getLeaf(false).openFile(file);
			} catch (error) {
				throw markNoteCreated(error);
			}
		}
	}).open();
}