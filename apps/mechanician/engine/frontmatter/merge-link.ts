/**
 * @file Writes links into list and text frontmatter
 * fields without repeating or replacing them.
 */
import type { App, TFile } from 'obsidian';
import { assertNoHash } from './build-frontmatter-block';
import { noteIdentity, toWikilink } from './note-identity';
import type { PushResult } from '../../types';

/**
 * Appends a link to a frontmatter list unless an entry for the same
 * note is already there. A missing or empty field becomes a list. Throws when
 * the field holds anything else that is not a list.
 * @param app The Obsidian app.
 * @param file The note whose frontmatter is changed.
 * @param key The list field.
 * @param link The wikilink to append.
 * @returns Whether the link was appended.
 */
export async function mergeLinkIntoFrontmatterArray(
	app: App,
	file: TFile,
	key: string,
	link: string
): Promise<boolean> {
	let added = false;

	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		const current = frontmatter[key];
		
		if (current !== undefined && current !== null && current !== '' && !Array.isArray(current)) {
			throw new Error(`The field "${ key }" in ${ file.path } is not a list.`);
		}

		const entries: unknown[] = Array.isArray(current) ? current : [];
		const identity = noteIdentity(link);
		const present = entries.some((entry) => typeof entry === 'string' && noteIdentity(entry) === identity);

		if (present) {
			return;
		}

		entries.push(link);
		frontmatter[key] = entries;
		added = true;
	});

	return added;
}

/**
 * Writes a link into a text field that is empty.
 * A field already naming the same note is unchanged,
 * and a field holding anything else is left as it is.
 * Throws when the field is a list.
 * @param app The Obsidian app.
 * @param file The note whose frontmatter is changed.
 * @param key The text field.
 * @param link The wikilink to write.
 * @returns What happened to the field.
 */
export async function setLinkInFrontmatter(
	app: App,
	file: TFile,
	key: string,
	link: string
): Promise<'added' | 'unchanged' | 'conflict'> {
	let outcome: 'added' | 'unchanged' | 'conflict' = 'conflict';

	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		const current = frontmatter[key];
		if (Array.isArray(current)) {
			throw new Error(`The field "${ key }" in ${ file.path } is a list.`);
		}

		if (current === undefined || current === null || current === '') {
			frontmatter[key] = link;
			outcome = 'added';
		} else if (typeof current === 'string' && noteIdentity(current) === noteIdentity(link)) {
			outcome = 'unchanged';
		}
	});

	return outcome;
}

/**
 * Writes a link into a text field, replacing a different value and recording
 * it in a list field when one is named. A field already naming the same note
 * is unchanged. Throws, changing nothing, when the field is a list, the
 * record field is not a list, or the replaced value holds a `#` that is not
 * part of a wikilink.
 * @param app The Obsidian app.
 * @param file The note whose frontmatter is changed.
 * @param key The text field.
 * @param link The wikilink to write.
 * @param recordIn The list field that records replaced values.
 * @param isRecordable Whether a replaced value may be recorded.
 * @returns What happened to the field,
 * and the replaced value when there was one.
 */
export async function transferLinkInFrontmatter(
	app: App,
	file: TFile,
	key: string,
	link: string,
	recordIn?: string,
	isRecordable: (previous: string) => boolean = () => true
): Promise<PushResult> {
	let result: PushResult = { outcome: 'conflict' };

	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		const current = frontmatter[key];
		if (Array.isArray(current)) {
			throw new Error(`The field "${ key }" in ${ file.path } is a list.`);
		}
		if (current === undefined || current === null || current === '') {
			frontmatter[key] = link;
			result = { outcome: 'added' };
			return;
		}
		if (typeof current !== 'string') {
			return;
		}
		if (noteIdentity(current) === noteIdentity(link)) {
			result = { outcome: 'unchanged' };
			return;
		}

		if (recordIn !== undefined && isRecordable(current)) {
			const record = frontmatter[recordIn] ?? [];
			if (!Array.isArray(record)) {
				throw new Error(`The field "${ recordIn }" in ${ file.path } is not a list.`);
			}
			const former = toWikilink(noteIdentity(current));
			assertNoHash(recordIn, former);
			const last: unknown = record[record.length - 1];
			if (typeof last !== 'string' || noteIdentity(last) !== noteIdentity(former)) {
				frontmatter[recordIn] = [...record as unknown[], former];
			}
		}
		frontmatter[key] = link;
		result = { outcome: 'transferred', previous: current };
	});

	return result;
}

/**
 * Removes every entry naming a note from a list field.
 * Does nothing when the field is missing or empty, and
 * throws when it is not a list.
 * @param app The Obsidian app.
 * @param file The note whose frontmatter is changed.
 * @param key The list field.
 * @param basename The basename of the note to remove.
 */
export async function removeLinkFromFrontmatterArray(
	app: App,
	file: TFile,
	key: string,
	basename: string
): Promise<void> {
	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		const current = frontmatter[key];
		if (current === undefined || current === null || current === '') {
			return;
		}
		if (!Array.isArray(current)) {
			throw new Error(`The field "${ key }" in ${ file.path } is not a list.`);
		}
		frontmatter[key] = current.filter((entry: unknown) => typeof entry !== 'string' || noteIdentity(entry) !== basename);
	});
}