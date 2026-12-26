/** @file Tests the message of a failed Accession pass. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { AccessionError } from './AccessionError';

const push = {
	targetField: 'related',
	targetPath: 'Old.md',
	value: '[[New]]'
};
const failed = [{ push, reason: 'locked' }];

describe('AccessionError', () => {
	it.each([
		[
			'names the pushes that landed',
			[push],
			'Landed: Old.md related += [[New]].'
		],
		[
			'says so when none landed',
			[],
			'Landed: none.'
		]
	])('%s', (
		_case,
		landed,
		expected
	) => {
		const error = new AccessionError(
			'New.md',
			landed,
			failed
		);

		expect(error.message).toContain(expected);
		expect(error.message).toContain('(locked)');
	});
});