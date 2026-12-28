/** @file Tests the Notices of an Accession pass. */
import type { AccessionResult } from '@lvnacy/mechanician-pact';
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { reportSkips, reportTransfers } from './report-skips';
import { watchNotices } from '../../test/fakes';

/**
 * Builds the result of a pass that did nothing.
 * @param overrides The parts of the result to replace.
 * @returns The result.
 */
function buildResult(overrides: Partial<AccessionResult> = {}): AccessionResult {
	return {
		failed: [],
		pushed: [],
		skipped: [],
		transferred: [],
		unchanged: [],
		...overrides
	};
}

const move = {
	previous: '[[A]]',
	targetField: 'owner',
	targetPath: 'Old.md',
	value: '[[B]]'
};

describe.each([
	[
		'reportSkips',
		reportSkips,
		{ skipped: [{ reason: 'Because.', ruleId: 'r' }] },
		'Because.'
	],
	[
		'reportTransfers',
		reportTransfers,
		{ transferred: [move] },
		'[[A]] to [[B]]'
	]
])('%s', (
	_name,
	report,
	overrides,
	expected
) => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('shows one Notice naming what happened', () => {
		const notices = watchNotices();
		vi.spyOn(console, 'warn').mockImplementation(() => undefined);

		report(buildResult(overrides));

		expect(notices()).toHaveLength(1);
		expect(notices()[0]).toContain(expected);
	});

	it('stays quiet when nothing happened', () => {
		const notices = watchNotices();

		report(buildResult());

		expect(notices()).toEqual([]);
	});
});