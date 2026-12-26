/** @file Tests marking errors thrown after a note was written. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { markNoteCreated, wasNoteCreated } from './note-created';

describe('markNoteCreated', () => {
	it('marks the error it was given', () => {
		const error = new Error('broke');

		const marked = markNoteCreated(error);

		expect(marked).toBe(error);
		expect(wasNoteCreated(marked)).toBe(true);
	});

	it('wraps a thrown value that is not an error', () => {
		const marked = markNoteCreated('broke');

		expect(marked.message).toBe('broke');
		expect(wasNoteCreated(marked)).toBe(true);
	});
});

describe('wasNoteCreated', () => {
	it.each([
		['an unmarked error', new Error('broke')],
		['a marked value that is not an error', { noteCreated: true }]
	])('returns false for %s', (_case, thrown) => {
		const result = wasNoteCreated(thrown);

		expect(result).toBe(false);
	});
});