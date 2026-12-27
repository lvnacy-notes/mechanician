/** @file Generates a story's scene templates. */
import {
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import type { SchemaBlock } from '@lvnacy/mechanician-pact';
import { SCENE_TEMPLATE_SUFFIXES, sceneTemplateSuffixForStage } from './scene-template-helpers';
import { getStoryStages } from './story-stages';
import { Scene } from '../assets/Scene';
import { Story } from '../assets/Story';
import {
	buildFrontmatterBlock,
	composeFields,
	readFrontmatter,
	toLinkList
} from '../../../engine';
import { SERIAL_STAGE, type SceneTemplateEngine } from '../../../types';

/** The created-date placeholder of each template engine. */
const DATE_PLACEHOLDERS: Record<SceneTemplateEngine, string> = {
	core: '{{date:YYYY-MM-DD}}',
	templater: '<% tp.date.now() %>'
};

/**
 * Writes the scene templates at the story folder's root and points each stage
 * manuscript at its template. Throws before writing when the story has no
 * title abbreviation.
 * @param request The app, story note, template engine, and scene schema.
 */
export async function createSceneTemplates(request: {
	app: App;
	storyNote: TFile;
	engine: SceneTemplateEngine;
	schema: SchemaBlock | undefined;
}): Promise<void> {
	const {
		app,
		engine,
		schema,
		storyNote
	} = request;
	const folder: TFolder | null = storyNote.parent;
	const frontmatter = readFrontmatter(app, storyNote);
	const abbreviation = frontmatter['title-abbv'];
	if (!folder || typeof abbreviation !== 'string' || !abbreviation) {
		throw new Error('The story needs a title-abbv to name its scene templates.');
	}
	const { title } = frontmatter;
	const story = new Story(app, {
		category: toLinkList(frontmatter.category),
		filename: storyNote.basename,
		title: typeof title === 'string' && title ? title : storyNote.basename
	});

	const stages = story.category[0] === 'serial'
		? [
			SERIAL_STAGE,
			'reassembly',
			''
		]
		: [''];
	const templates = stages.map((stage) => {
		const suffix = stage
			? sceneTemplateSuffixForStage(stage)
			: SCENE_TEMPLATE_SUFFIXES.editorial;
		return {
			path: `${ folder.path }/${ abbreviation }-${ suffix }.md`,
			stage,
			suffix
		};
	});
	const missing = templates.filter(({ path }) => !app.vault.getAbstractFileByPath(path));
	for (const { path, stage } of missing) {
		const scene = new Scene(app, {
			filename: 'template',
			schema,
			stage,
			tags: [story.storyTag]
		});
		const fields = composeFields(scene, Scene);
		fields.created = DATE_PLACEHOLDERS[engine];
		await app.vault.create(path, `${ buildFrontmatterBlock(fields) }\n\n${ scene.getBody() }`);
	}

	for (const stage of getStoryStages(frontmatter)) {
		const manuscript = app.vault.getAbstractFileByPath(`${ folder.path }/${ stage }/${ stage }.md`);
		const template = templates
			.find(({ suffix }) => suffix === sceneTemplateSuffixForStage(stage));
		if (manuscript instanceof TFile && template) {
			const point = (data: Record<string, unknown>): void => {
				const longform = typeof data.longform === 'object' && data.longform !== null
					? data.longform
					: {};
				if (!('sceneTemplate' in longform) || !longform.sceneTemplate) {
					data.longform = { ...longform, sceneTemplate: template.path };
				}
			};
			await app.fileManager.processFrontMatter(manuscript, point);
		}
	}
}