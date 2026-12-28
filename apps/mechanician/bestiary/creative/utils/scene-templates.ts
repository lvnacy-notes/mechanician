/** @file Generates a story's scene templates. */
import {
	TFile,
	TFolder,
	type App
} from 'obsidian';
import type { SchemaBlock } from '@lvnacy/mechanician-pact';
import { SCENE_TEMPLATE_SUFFIXES, sceneTemplateSuffixForStage } from './scene-template-helpers';
import { getStoryStages } from './story-stages';
import { templatePath, templateRoot } from './template-path';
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
 * Writes the missing scene templates, in the template folder or else the story
 * folder, and points stage manuscripts at them. A template name the curator
 * chose is left alone. Throws before writing when the story has no title
 * abbreviation, Core templates has no folder, the folder does not exist, or a
 * template there belongs to another story.
 * @param request The app, story note, engine, template folder, and schema.
 */
export async function createSceneTemplates(request: {
	app: App;
	storyNote: TFile;
	engine: SceneTemplateEngine;
	templateFolder?: string;
	schema: SchemaBlock | undefined;
}): Promise<void> {
	const {
		app,
		engine,
		schema,
		storyNote,
		templateFolder = ''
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

	if (engine === 'core' && !templateFolder) {
		throw new Error('Core templates needs a scene template folder. Choose one in settings.');
	}
	const root = templateRoot(templateFolder, folder.path);
	if (templateFolder && templateFolder !== '/'
		&& !(app.vault.getAbstractFileByPath(templateFolder) instanceof TFolder)) {
		throw new Error(`The scene template folder "${ templateFolder }" does not exist.`);
	}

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
		const name = `${ abbreviation }-${ suffix }.md`;
		return {
			name,
			path: templatePath(root, name),
			stage,
			suffix
		};
	});
	for (const { path } of templates) {
		const file = app.vault.getAbstractFileByPath(path);
		if (file instanceof TFile
			&& !toLinkList(readFrontmatter(app, file).tags).includes(story.storyTag)) {
			throw new Error(`${ path } is not tagged for this story. Is its title-abbv shared?`);
		}
	}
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
				const current = 'sceneTemplate' in longform ? longform.sceneTemplate : '';
				// This command wrote any path that ends in the generated name.
				if (!current || (typeof current === 'string'
					&& current.split('/').pop() === template.name)) {
					data.longform = { ...longform, sceneTemplate: template.path };
				}
			};
			await app.fileManager.processFrontMatter(manuscript, point);
		}
	}
}