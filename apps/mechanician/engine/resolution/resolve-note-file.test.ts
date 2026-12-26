/** @file Tests resolving a wikilink to its note. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { resolveNoteFile } from './resolve-note-file';
import { buildApp } from '../../test/fakes';

describe('resolveNoteFile', () => {
	it('resolves a link carrying a heading and an alias', () => {
		const app = buildApp({ Old: {} });

		const file = resolveNoteFile(
			app,
			'New.md',
			' [[Old#part|alias]] '
		);

		expect(file.path).toBe('Old.md');
	});

	it.each([
		[
			'text that is not a wikilink',
			'Old',
			'is not a wikilink'
		],
		[
			'a link naming only a heading',
			'[[#part]]',
			'Cannot resolve'
		],
		[
			'a link naming no note',
			'[[Nobody]]',
			'Cannot resolve'
		]
	])('throws on %s', (
		_case,
		link,
		message
	) => {
		const app = buildApp({ Old: {} });

		expect(() => resolveNoteFile(
			app,
			'New.md',
			link
		)).toThrow(message);
	});
});