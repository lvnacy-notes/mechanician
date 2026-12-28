/** @file The Create manuscript command, which also repairs a stage. */
import {
	Notice,
	type App,
	type Command
} from 'obsidian';
import { ChangesModal } from './assets/ChangesModal';
import { ManuscriptModal } from './assets/ManuscriptModal';
import { applyChanges } from './utils/apply-changes';
import { loadCreativeSchema } from './utils/creative-schema';
import { planStage } from './utils/plan-stage';
import { requireStory } from './utils/require-story';
import { isOperationalVisible, reportError } from '../../engine';
import type { PluginSettings } from '../../types';

const COMMAND_ID = 'creative-create-manuscript';

/**
 * Builds the Create manuscript command.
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
		name: 'Create manuscript',
		checkCallback: (checking) => {
			const visible = settings.modules.creative && isOperationalVisible(app, 'story');
			if (visible && !checking) {
				openManuscriptModal(app, settings)
					.catch((error: unknown) => reportError(COMMAND_ID, error));
			}
			return visible;
		}
	};
}

/**
 * Opens the manuscript modal for the enclosing story, then confirms the
 * changes it leads to.
 * @param app The Obsidian app.
 * @param settings The plugin settings.
 */
async function openManuscriptModal(
	app: App,
	settings: PluginSettings
): Promise<void> {
	const storyNote = requireStory(app);
	const { manuscript: schema } = await loadCreativeSchema({
		app,
		folder: storyNote.parent,
		vaultSchemaPath: settings.vaultSchemaPath
	});

	new ManuscriptModal(app, {
		schema,
		onSubmit: async (result) => {
			const changes = await planStage({
				app,
				storyNote,
				result,
				schema,
				templateFolder: settings.sceneTemplateFolder
			});
			if (changes.length === 0) {
				new Notice('Nothing to repair.');
				return;
			}
			new ChangesModal(app, {
				changes,
				onConfirm: () => {
					applyChanges(changes)
						.catch((error: unknown) => reportError(COMMAND_ID, error));
				}
			}).open();
		}
	}).open();
}