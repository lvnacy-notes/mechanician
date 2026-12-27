/** @file Reads the stages a story already has. */
import {
	TFile,
	TFolder,
	type App
} from 'obsidian';
import { getStoryStages } from './story-stages';
import { readFrontmatter } from '../../../engine';

/**
 * Returns the stages linked from the story note, then those found only as
 * folders holding a manuscript note of the same name.
 * @param request The app, story folder, and story frontmatter.
 * @returns The stages.
 */
export function readStages(request: {
	app: App;
	folder: TFolder;
	frontmatter: Record<string, unknown>;
}): string[] {
	const {
		app,
		folder,
		frontmatter
	} = request;
	const unlinked = folder.children
		.filter((child): child is TFolder => child instanceof TFolder)
		.filter((child) => {
			const note = app.vault.getAbstractFileByPath(`${ child.path }/${ child.name }.md`);
			return note instanceof TFile && readFrontmatter(app, note).class === 'manuscript';
		})
		.map((child) => child.name)
		.sort();

	return Array.from(new Set([...getStoryStages(frontmatter), ...unlinked]));
}