/** @file Gathers what the stage notes take from their story. */
import type { TFolder } from 'obsidian';
import { toStoryTag } from './story-tag';
import { templateRoot } from './template-path';
import { toLinkList } from '../../../engine';
import type { StoryContext } from '../../../types';

/**
 * Returns the story's shared values.
 * @param request The story folder, note name, and frontmatter.
 * @returns The values.
 */
export function describeStory(request: {
	folder: TFolder;
	basename: string;
	frontmatter: Record<string, unknown>;
	templateFolder?: string;
}): StoryContext {
	const {
		basename,
		folder,
		frontmatter,
		templateFolder = ''
	} = request;
	const title = typeof frontmatter.title === 'string' && frontmatter.title
		? frontmatter.title
		: basename;
	const abbreviation = frontmatter['title-abbv'];

	return {
		abbreviation: typeof abbreviation === 'string' ? abbreviation : '',
		affiliations: toLinkList(frontmatter.affiliations),
		root: folder.path,
		tag: toStoryTag(title),
		templateRoot: templateRoot(templateFolder, folder.path),
		title
	};
}