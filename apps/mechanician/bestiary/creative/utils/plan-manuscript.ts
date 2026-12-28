/** @file Plans the folder and manuscript note of one stage. */
import { TFile, type App } from 'obsidian';
import type { FrontmatterValue, SchemaBlock } from '@lvnacy/mechanician-pact';
import { planNote } from './plan-note';
import { sceneTemplateSuffixForStage } from './scene-template-helpers';
import { templatePath } from './template-path';
import { Manuscript } from '../assets/Manuscript';
import { composeFields } from '../../../engine';
import type { Change, StoryContext } from '../../../types';

/**
 * Returns the changes that create or repair a stage.
 * @param request The app, story, stage, the stage it follows, the folder name
 * it sits in now (`null` when it has none), and the manuscript schema.
 * @returns The changes.
 */
export async function planManuscript(request: {
	app: App;
	story: StoryContext;
	stage: string;
	priorStage: string | null;
	location: string | null;
	schema: SchemaBlock | undefined;
	schemaFields?: Record<string, FrontmatterValue>;
}): Promise<Change[]> {
	const {
		app,
		location,
		priorStage,
		schema,
		schemaFields,
		stage,
		story
	} = request;
	const folder = `${ story.root }/${ stage }`;
	const template = templatePath(
		story.templateRoot,
		`${ story.abbreviation }-${ sceneTemplateSuffixForStage(stage) }.md`
	);
	const manuscript = new Manuscript(app, {
		affiliations: story.affiliations,
		category: ['draft'],
		context: [],
		filename: stage,
		folder,
		priorStage,
		sceneTemplate: app.vault.getAbstractFileByPath(template) ? template : '',
		schema,
		schemaFields,
		stage,
		storyTag: story.tag,
		title: story.title
	});
	const note = location
		? app.vault.getAbstractFileByPath(`${ story.root }/${ location }/${ location }.md`)
		: null;
	if (note instanceof TFile) {
		return await planNote({
			app,
			note,
			fields: composeFields(manuscript, Manuscript),
			body: manuscript.getBody()
		});
	}

	return [{
		label: `Create the ${ stage } manuscript`,
		apply: async () => {
			if (!app.vault.getAbstractFileByPath(folder)) {
				await app.vault.createFolder(folder);
			}
			await manuscript.create();
		}
	}];
}