/** @file Plans a story: every folder and note it should hold. */
import {
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import type { SchemaBlock, StoryModalResult } from '@lvnacy/mechanician-pact';
import { describeStory } from './describe-story';
import { getStagePipeline } from './manuscript-pipelines';
import { planManuscript } from './plan-manuscript';
import { planNote } from './plan-note';
import { readStages } from './read-stages';
import { orderStages } from './stage-order';
import { storyNoteName } from './story-note-name';
import { Scene } from '../assets/Scene';
import { Story } from '../assets/Story';
import { StoryArchive } from '../assets/StoryArchive';
import {
	composeFields,
	layoutNamesOf,
	readFrontmatter,
	renderSchemaNote,
	toLinkList
} from '../../../engine';
import type { Change, StoryContext } from '../../../types';

/**
 * Returns the changes that bring a story folder up to what its category needs.
 * A complete story yields none. Throws before any change when the category or
 * title abbreviation is unknown, the stages cannot be reconciled, or the name
 * of a new story note is taken.
 * @param request The app, story folder, story note, modal result, and schema.
 * @returns The changes, in the order to apply them.
 */
export async function planStory(request: {
	app: App;
	folder: TFolder;
	storyNote: TFile | null;
	result: StoryModalResult | null;
	templateFolder?: string;
	schema: Record<string, SchemaBlock>;
}): Promise<Change[]> {
	const {
		app,
		folder,
		result,
		schema,
		storyNote,
		templateFolder
	} = request;
	const frontmatter = storyNote ? readFrontmatter(app, storyNote) : {};
	const recorded = toLinkList(frontmatter.category).filter(Boolean);
	const category = recorded.length > 0 ? recorded : result?.category ?? [];
	const basename = storyNote?.basename ?? storyNoteName({
		requested: result?.filename ?? '',
		folderName: folder.name
	});
	const notePath = `${ folder.path }/${ basename }.md`;
	if (!storyNote && app.vault.getAbstractFileByPath(notePath)) {
		throw new Error(`${ notePath } already exists and is not a container note.`);
	}
	const described = describeStory({
		folder,
		basename: storyNote?.basename ?? folder.name,
		frontmatter: storyNote ? frontmatter : { title: result?.title?.trim() },
		templateFolder
	});
	const context = {
		...described,
		abbreviation: described.abbreviation || (result?.titleAbbv ?? ''),
		affiliations: described.affiliations.length > 0
			? described.affiliations
			: result?.affiliations ?? []
	};
	if (!context.abbreviation) {
		throw new Error('Title abbreviation is required: it names the scene templates.');
	}
	const [lengthForm = ''] = category;
	const stages = orderStages({
		lengthForm,
		pipeline: getStagePipeline(lengthForm),
		existing: readStages({
			app,
			folder,
			frontmatter
		})
	});

	const changes: Change[] = [];
	for (const [index, stage] of stages.entries()) {
		changes.push(...await planManuscript({
			app,
			story: context,
			stage,
			priorStage: stages[index - 1] ?? null,
			location: stage,
			schema: schema.manuscript
		}));
	}
	changes.push(...await planArchive({
		app,
		story: context,
		schema: schema.archive
	}));
	changes.push(...planSchemaNote({
		app,
		folder,
		schema: schema.scene
	}));

	const {
		stage: _stage,
		stages: _stages,
		...options
	} = result ?? {};
	const story = new Story(app, {
		...options,
		affiliations: context.affiliations,
		category,
		filename: basename,
		folder: folder.path,
		manuscriptLinks: Object.fromEntries(stages.map((stage) => [stage, stage])),
		schema: schema.story,
		stages,
		title: context.title,
		titleAbbv: context.abbreviation
	});
	changes.push(...storyNote
		? await planNote({
			app,
			note: storyNote,
			fields: composeFields(story, Story),
			body: story.getBody()
		})
		: [{
			label: `Create the story note ${ basename }`,
			apply: async () => {
				await story.create();
			}
		}]);

	return changes;
}

/**
 * Returns the changes that create or repair the archive and its folders.
 * @param request The app, story, and archive schema.
 * @returns The changes.
 */
async function planArchive(request: {
	app: App;
	story: StoryContext;
	schema: SchemaBlock | undefined;
}): Promise<Change[]> {
	const {
		app,
		schema,
		story
	} = request;
	const root = `${ story.root }/ARCHIVE`;
	const changes: Change[] = [];

	for (const path of [
		root,
		`${ root }/DRAFTS`,
		`${ root }/CHANGELOG`
	]) {
		if (!app.vault.getAbstractFileByPath(path)) {
			changes.push({
				label: `Create the folder ${ path }`,
				apply: async () => {
					await app.vault.createFolder(path);
					if (path !== root) {
						await app.vault.create(`${ path }/.gitkeep`, '');
					}
				}
			});
		}
	}

	const archive = new StoryArchive(app, {
		category: ['overview'],
		filename: 'ARCHIVE',
		folder: root,
		moduleTag: story.tag,
		schema
	});
	const note = app.vault.getAbstractFileByPath(`${ root }/ARCHIVE.md`);
	changes.push(...note instanceof TFile
		? await planNote({
			app,
			note,
			fields: composeFields(archive, StoryArchive),
			body: archive.getBody()
		})
		: [{
			label: 'Create the story archive note',
			apply: async () => {
				await archive.create();
			}
		}]);

	return changes;
}

/**
 * Returns the change that writes the story's schema note, when it has none.
 * @param request The app, story folder, and scene schema.
 * @returns The changes.
 */
function planSchemaNote(request: {
	app: App;
	folder: TFolder;
	schema: SchemaBlock | undefined;
}): Change[] {
	const {
		app,
		folder,
		schema
	} = request;
	if (folder.children.some((child) => child.name.endsWith('-schema.md'))) {
		return [];
	}
	const name = folder.name.replace(/\s+/g, '-').toLowerCase();
	const path = `${ folder.path }/${ name }-schema.md`;

	return [{
		label: `Create the schema note ${ path }`,
		apply: async () => {
			await app.vault.create(path, renderSchemaNote({
				scene: schema ?? { fields: layoutNamesOf(Scene, 'Scene') }
			}));
		}
	}];
}