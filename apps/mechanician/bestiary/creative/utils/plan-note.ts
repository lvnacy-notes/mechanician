/** @file Plans the repair of one existing note. */
import type { App, TFile } from 'obsidian';
import { replaceSections } from './dashboard-regions';
import { repairFrontmatter } from './repair-frontmatter';
import { readFrontmatter } from '../../../engine';
import type { Change } from '../../../types';

/**
 * Returns the changes that give a note its missing frontmatter and current
 * dashboard sections. A note that needs neither yields none.
 * @param request The app, note, wanted fields, and marked body.
 * @returns The changes.
 */
export async function planNote(request: {
	app: App;
	note: TFile;
	fields: Record<string, unknown>;
	body: string;
}): Promise<Change[]> {
	const {
		app,
		body,
		fields,
		note
	} = request;
	const changes: Change[] = [];

	if (repairFrontmatter(structuredClone(readFrontmatter(app, note)), fields)) {
		changes.push({
			label: `Repair the frontmatter of ${ note.path }`,
			apply: () => app.fileManager.processFrontMatter(
				note,
				(data: Record<string, unknown>) => {
					repairFrontmatter(data, fields);
				}
			)
		});
	}
	const content = await app.vault.read(note);
	if (replaceSections(content, body) !== content) {
		changes.push({
			label: `Rebuild the dashboard of ${ note.path }`,
			apply: async () => {
				await app.vault.process(note, (current) => replaceSections(current, body));
			}
		});
	}

	return changes;
}