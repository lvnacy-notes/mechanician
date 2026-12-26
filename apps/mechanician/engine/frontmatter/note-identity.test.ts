/** @file Tests reducing a wikilink to the note it names. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { noteIdentity } from './note-identity';

describe('noteIdentity', () => {
	it.each([
		['an alias', '[[Note|alias]]'],
		['a heading', '[[Note#part]]'],
		['a folder path', '[[a/b/Note]]']
	])('removes %s', (_case, link) => {
		const result = noteIdentity(link);

		expect(result).toBe('Note');
	});
});