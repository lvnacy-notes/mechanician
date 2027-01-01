/** @file Plans adding or repairing one stage of an existing story. */
import {
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import type { ManuscriptModalResult, SchemaBlock } from '@lvnacy/mechanician-pact';
import { describeStory } from './describe-story';
import { planManuscript } from './plan-manuscript';
import { planNote } from './plan-note';
import { planRename } from './plan-rename';
import { readStages } from './read-stages';
import {
	assertEditLimit,
	nextEditName,
	orderStages
} from './stage-order';
import { toStoryTag } from './story-tag';
import { Story } from '../assets/Story';
import {
	composeFields,
	readFrontmatter,
	toLinkList
} from '../../../engine';
import type { Change, StoryContext } from '../../../types';

/**
 * Returns the changes for a named stage. An existing name is repaired, and a
 * new name goes before `final`. Naming `final` when there is one renames the
 * old one to the next numbered edit. Throws before any change on a bad name.
 * @param request The app, story note, modal result, and manuscript schema.
 * @returns The changes, in the order to apply them.
 */
export async function planStage(request: {
	app: App;
	storyNote: TFile;
	result: ManuscriptModalResult;
	templateFolder?: string;
	schema: SchemaBlock | undefined;
}): Promise<Change[]> {
	const {
		app,
		result,
		schema,
		storyNote,
		templateFolder
	} = request;
	const folder: TFolder | null = storyNote.parent;
	if (!folder) {
		throw new Error('The story note has no folder.');
	}
	const frontmatter = readFrontmatter(app, storyNote);
	const existing = readStages({
		app,
		folder,
		frontmatter
	});
	const story = describeStory({
		folder,
		basename: storyNote.basename,
		frontmatter,
		templateFolder
	});
	const { stage } = result;
	const category = toLinkList(frontmatter.category);

	if (stage !== 'final' && existing.includes(stage)) {
		const changes = await planManuscript({
			app,
			story,
			stage,
			priorStage: existing[existing.indexOf(stage) - 1] ?? null,
			location: stage,
			schema
		});
		return [
			...changes,
			...await planStoryCard({
				app,
				storyNote,
				story,
				category,
				stages: existing
			})
		];
	}

	const renamed = stage === 'final' && existing.includes('final') ? nextEditName(existing) : null;
	const kept = existing.map((name) => name === 'final' && renamed ? renamed : name);
	assertStageName(stage, kept);
	assertEditLimit(stage);
	const stages = orderStages({
		lengthForm: category[0] ?? '',
		pipeline: [],
		existing: [...kept, stage]
	});

	const changes: Change[] = renamed
		? planRename({
			app,
			story,
			storyNote,
			to: renamed
		})
		: [];
	const touched = new Set([
		renamed,
		stage,
		'final'
	]);
	for (const [index, name] of stages.entries()) {
		if (!touched.has(name)) {
			continue;
		}
		let location: string | null = name;
		if (name === renamed) {
			location = 'final';
		} else if (name === stage) {
			location = null;
		}
		changes.push(...await planManuscript({
			app,
			story,
			stage: name,
			priorStage: stages[index - 1] ?? null,
			location,
			schema,
			schemaFields: name === stage ? result.schemaFields : undefined
		}));
	}
	changes.push(...await planStoryCard({
		app,
		storyNote,
		story,
		category,
		stages
	}));

	return changes;
}

/**
 * Throws unless a new name is a valid tag and overlaps no stage. Stage queries
 * match by substring, so an overlapping name would be counted twice.
 * @param stage The name.
 * @param stages The other stages.
 */
function assertStageName(
	stage: string,
	stages: string[]
): void {
	if (stage !== toStoryTag(stage)) {
		throw new Error('A stage name holds lowercase letters, numbers, and hyphens.');
	}
	const clash = stages.find((other) => other.includes(stage) || stage.includes(other));
	if (clash) {
		throw new Error(`The stage name "${ stage }" overlaps "${ clash }".`);
	}
}

/**
 * Returns the changes to the story note for a list of stages.
 * @param request The app, story note, story, category, and stages.
 * @returns The changes.
 */
function planStoryCard(request: {
	app: App;
	storyNote: TFile;
	story: StoryContext;
	category: string[];
	stages: string[];
}): Promise<Change[]> {
	const {
		app,
		category,
		stages,
		story,
		storyNote
	} = request;
	const card = new Story(app, {
		affiliations: story.affiliations,
		category,
		filename: storyNote.basename,
		folder: story.root,
		manuscriptLinks: Object.fromEntries(stages.map((stage) => [stage, stage])),
		stages,
		title: story.title,
		titleAbbv: story.abbreviation
	});

	return planNote({
		app,
		note: storyNote,
		fields: composeFields(card, Story),
		body: card.getBody()
	});
}