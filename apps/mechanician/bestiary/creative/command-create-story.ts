/** @file The Create story command, which also repairs an existing story. */
import {
	Notice,
	TFile,
	type App,
	type Command,
	type TFolder
} from 'obsidian';
import { ChangesModal } from './assets/ChangesModal';
import { StoryModal } from './assets/StoryModal';
import { applyChanges } from './utils/apply-changes';
import { loadCreativeSchema } from './utils/creative-schema';
import { describeStory } from './utils/describe-story';
import { planStory } from './utils/plan-story';
import {
	isOperationalVisible,
	isScaffoldVisible,
	markNoteCreated,
	readFrontmatter,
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
 * Applies the changes to a new story at once, and to an existing one only after
 * confirmation.
 * @param app The Obsidian app.
 * @param plan The changes, story folder, and existing story note.
 */
function finish(
	app: App,
	plan: {
		changes: Awaited<ReturnType<typeof planStory>>;
		folder: TFolder;
		storyNote: TFile | null;
	}
): void {
	const {
		changes,
		folder,
		storyNote
	} = plan;
	const apply = (): void => {
		applyChanges(changes)
			.then(async () => {
				const note = app.vault.getAbstractFileByPath(`${ folder.path }/${ folder.name }.md`);
				if (!storyNote && note instanceof TFile) {
					try {
						await app.workspace.getLeaf(false).openFile(note);
					} catch (error) {
						throw markNoteCreated(error);
					}
				}
			})
			.catch((error: unknown) => reportError(COMMAND_ID, error));
	};

	if (changes.length === 0) {
		new Notice('Nothing to repair.');
	} else if (storyNote) {
		new ChangesModal(app, { changes, onConfirm: apply }).open();
	} else {
		apply();
	}
}

/**
 * Finds the story folder and note, and asks for what the note lacks.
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
	const story = container?.type === 'story' ? container.note : null;
	const folder = story ? story.parent : active;
	if (!folder || folder.isRoot()) {
		throw new Error('A story cannot be scaffolded at the vault root.');
	}
	const named = app.vault.getAbstractFileByPath(`${ folder.path }/${ folder.name }.md`);
	const storyNote = story ?? (named instanceof TFile ? named : null);
	const frontmatter = storyNote ? readFrontmatter(app, storyNote) : {};
	if (frontmatter.class && frontmatter.class !== 'story') {
		throw new Error(`${ storyNote?.path } is not a story note.`);
	}
	/**
	 * Throws for a title that makes no tag, before anything is asked or
	 * written.
	 */ 
	describeStory({
		folder,
		basename: storyNote?.basename ?? folder.name,
		frontmatter
	});
	const schema = await loadCreativeSchema({
		app,
		folder,
		vaultSchemaPath: settings.vaultSchemaPath
	});
	const run = async (result: StoryModal['result'] | null): Promise<void> => {
		const changes = await planStory({
			app,
			folder,
			storyNote,
			result,
			schema,
			templateFolder: settings.sceneTemplateFolder
		});
		finish(app, {
			changes,
			folder,
			storyNote
		});
	};

	if (frontmatter.category && frontmatter['title-abbv']) {
		await run(null);
		return;
	}
	new StoryModal(app, { schema: schema.story, onSubmit: run }).open();
}