/** @file Creates a story in a folder, or repairs the one there. */
import {
	Notice,
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import { applyChanges } from './apply-changes';
import { loadCreativeSchema } from './creative-schema';
import { describeStory } from './describe-story';
import { planStory } from './plan-story';
import { storyNoteName } from './story-note-name';
import { ChangesModal } from '../assets/ChangesModal';
import { StoryModal } from '../assets/StoryModal';
import {
	markNoteCreated,
	readFrontmatter,
	reportError
} from '../../../engine';
import type { Change, PluginSettings } from '../../../types';

const CONTEXT = 'creative-create-story';

/**
 * Asks for what the story lacks, then creates or repairs it. Throws at the
 * vault root.
 * @param request The app, settings, story folder, and existing story note or
 * `null`.
 */
export async function runCreateStory(request: {
	app: App;
	settings: PluginSettings;
	folder: TFolder | null;
	storyNote: TFile | null;
}): Promise<void> {
	const {
		app,
		folder,
		settings,
		storyNote
	} = request;
	if (!folder || folder.isRoot()) {
		throw new Error('A story cannot be scaffolded at the vault root.');
	}
	const frontmatter = storyNote ? readFrontmatter(app, storyNote) : {};
	if (storyNote) {
		/**
		 * Throws for a title that makes no tag, before anything is asked or
		 * written.
		 */
		describeStory({
			folder,
			basename: storyNote.basename,
			frontmatter
		});
	}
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
		const name = storyNote?.basename ?? storyNoteName({
			requested: result?.filename ?? '',
			folderName: folder.name
		});
		finish(app, {
			changes,
			notePath: `${ folder.path }/${ name }.md`,
			repairing: storyNote !== null
		});
	};

	if (frontmatter.category && frontmatter['title-abbv']) {
		await run(null);
		return;
	}
	new StoryModal(app, {
		defaultName: storyNote ? undefined : folder.name,
		schema: schema.story,
		onSubmit: run
	}).open();
}

/**
 * Applies the changes to a new story at once and opens its note, and applies
 * those to an existing story only after confirmation.
 * @param app The Obsidian app.
 * @param plan The changes, story note path, and whether the story exists.
 */
function finish(
	app: App,
	plan: {
		changes: Change[];
		notePath: string;
		repairing: boolean;
	}
): void {
	const {
		changes,
		notePath,
		repairing
	} = plan;
	const apply = (): void => {
		applyChanges(changes)
			.then(async () => {
				const note = app.vault.getAbstractFileByPath(notePath);
				if (!repairing && note instanceof TFile) {
					try {
						await app.workspace.getLeaf(false).openFile(note);
					} catch (error) {
						throw markNoteCreated(error);
					}
				}
			})
			.catch((error: unknown) => reportError(CONTEXT, error));
	};

	if (changes.length === 0) {
		new Notice('Nothing to repair.');
	} else if (repairing) {
		new ChangesModal(app, { changes, onConfirm: apply }).open();
	} else {
		apply();
	}
}
