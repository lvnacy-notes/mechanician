/** @file Plans renaming the `final` stage. */
import {
	TFile,
	TFolder,
	type App
} from 'obsidian';
import { readFrontmatter } from '../../../engine';
import type { Change, StoryContext } from '../../../types';

/**
 * Returns the change that renames `final`: its folder, manuscript note, scene
 * `stage` fields, and the story note's link, sorting entry, and stage.
 * Manuscript dashboards are rebuilt separately.
 * @param request The app, story, story note, and new name.
 * @returns The changes.
 */
export function planRename(request: {
	app: App;
	story: StoryContext;
	storyNote: TFile;
	to: string;
}): Change[] {
	const {
		app,
		story,
		storyNote,
		to
	} = request;
	const source = `${ story.root }/final`;
	const target = `${ story.root }/${ to }`;
	if (app.vault.getAbstractFileByPath(target)) {
		throw new Error(`A file already exists at ${ target }`);
	}
	const folder = app.vault.getAbstractFileByPath(source);
	if (!(folder instanceof TFolder)) {
		throw new Error(`No folder at ${ source }`);
	}
	const scenes = folder.children.filter((child): child is TFile => child instanceof TFile
		&& child.extension === 'md'
		&& readFrontmatter(app, child).class === 'scene');

	return [{
		label: `Rename final to ${ to }, with ${ scenes.length } scene(s)`,
		apply: async () => {
			const note = app.vault.getAbstractFileByPath(`${ source }/final.md`);
			await app.vault.rename(folder, target);
			if (note instanceof TFile) {
				await app.vault.rename(note, `${ target }/${ to }.md`);
				await app.fileManager.processFrontMatter(note, (data: Record<string, unknown>) => {
					data.stage = to;
					const { longform } = data;
					if (typeof longform === 'object' && longform !== null) {
						data.longform = { ...longform, draftTitle: to };
					}
				});
			}
			for (const scene of scenes) {
				await app.fileManager.processFrontMatter(scene, (data: Record<string, unknown>) => {
					data.stage = to;
				});
			}
			await app.fileManager.processFrontMatter(storyNote, (data: Record<string, unknown>) => {
				renameLink(data, to);
			});
		}
	}];
}

/**
 * Renames the `final` link key in place, with its sorting entry and stage.
 * @param data The story frontmatter, changed in place.
 * @param to The new name.
 */
function renameLink(
	data: Record<string, unknown>,
	to: string
): void {
	const entries = Object.entries(data);
	for (const [key] of entries) {
		Reflect.deleteProperty(data, key);
	}
	for (const [key, value] of entries) {
		if (key === 'final') {
			data[to] = `[[${ to }]]`;
		} else {
			data[key] = value;
		}
	}
	if (data.stage === 'final') {
		data.stage = to;
	}
	const sorting = data['sorting-spec'];
	if (typeof sorting === 'string') {
		data['sorting-spec'] = sorting
			.split('\n')
			.map((line) => line === 'final' ? to : line)
			.join('\n');
	}
}