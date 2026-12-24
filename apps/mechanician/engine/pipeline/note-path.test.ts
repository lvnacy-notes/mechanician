/** @file Tests note path construction. */
import type { ClassInstance } from '@lvnacy/mechanician-pact';
import {
	describe,
	expect,
	it,
} from 'vitest';
import { notePath } from './note-path';

describe('notePath', () => {
	it.each([
		[
			'',
			'Note.md'
		],
		[
			'/',
			'Note.md'
		],
		[
			'A/B',
			'A/B/Note.md'
		],
	])('builds the path in folder "%s"', (folder, expected) => {
		expect(notePath({
			filename: 'Note',
			folder
		} as ClassInstance)).toBe(expected);
	});
});
