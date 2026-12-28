/** @file Reads what a new scene takes from the manuscript enclosing it. */
import {
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import type { SceneDefaults } from '@lvnacy/mechanician-pact';
import { statusFieldFor } from './status-values';
import {
	containersIn,
	readFrontmatter,
	toLinkList
} from '../../../engine';

/**
 * Returns the stage, status, and tags of the nearest manuscript note at or
 * above a folder. The search stops at a container folder.
 * @param app The Obsidian app.
 * @param folder The folder to start from.
 * @returns The values, or `undefined` outside every manuscript.
 */
export function manuscriptDefaults(
	app: App,
	folder: TFolder | null
): SceneDefaults | undefined {
	for (let current = folder; current; current = current.parent) {
		const frontmatter = current.children
			.filter((child): child is TFile => child instanceof TFile && child.extension === 'md')
			.map((file) => readFrontmatter(app, file))
			.find((data) => data.class === 'manuscript');
		if (frontmatter) {
			const stage = typeof frontmatter.stage === 'string' ? frontmatter.stage : '';
			const status = frontmatter[statusFieldFor(stage)];
			return {
				editorialStatus: typeof status === 'string' ? status : '',
				stage,
				tags: toLinkList(frontmatter.tags)
			};
		}
		if (containersIn(app, current).length > 0) {
			return undefined;
		}
	}
	return undefined;
}
