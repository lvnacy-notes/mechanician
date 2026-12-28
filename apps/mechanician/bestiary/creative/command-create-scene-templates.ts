/** @file The Create scene templates command. */
import type { App, Command } from 'obsidian';
import { loadCreativeSchema } from './utils/creative-schema';
import { requireStory } from './utils/require-story';
import { createSceneTemplates } from './utils/scene-templates';
import { isOperationalVisible, reportError } from '../../engine';
import type { PluginSettings } from '../../types';

const COMMAND_ID = 'creative-create-scene-templates';

/**
 * Builds the Create scene templates command.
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
		name: 'Create scene templates',
		checkCallback: (checking) => {
			const visible = settings.modules.creative && isOperationalVisible(app, 'story');
			if (visible && !checking) {
				generate(app, settings).catch((error: unknown) => reportError(COMMAND_ID, error));
			}
			return visible;
		}
	};
}

/**
 * Generates the templates of the enclosing story.
 * @param app The Obsidian app.
 * @param settings The plugin settings.
 */
async function generate(
	app: App,
	settings: PluginSettings
): Promise<void> {
	const storyNote = requireStory(app);
	const { scene: schema } = await loadCreativeSchema({
		app,
		folder: storyNote.parent,
		vaultSchemaPath: settings.vaultSchemaPath
	});
	await createSceneTemplates({
		app,
		engine: settings.sceneTemplateEngine,
		templateFolder: settings.sceneTemplateFolder,
		schema,
		storyNote
	});
}