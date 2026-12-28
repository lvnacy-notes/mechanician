/** @file Tests reporting errors and conditions. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import {
	errorMessage,
	reportError,
	reportNotice
} from './report';
import { watchNotices } from '../../test/fakes';

afterEach(() => {
	vi.restoreAllMocks();
});

describe('errorMessage', () => {
	it.each([
		[
			'the message of an error',
			new Error('broke'),
			'broke'
		],
		[
			'the string form of anything else',
			7,
			'7'
		]
	])('returns %s', (
		_case,
		thrown,
		expected
	) => {
		const result = errorMessage(thrown);

		expect(result).toBe(expected);
	});
});

describe('reportError', () => {
	it('logs the error and shows one Notice', () => {
		const notices = watchNotices();
		const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const error = new Error('broke');

		reportError('create', error);

		expect(log).toHaveBeenCalledWith('Mechanician: create', error);
		expect(notices()).toEqual(['Mechanician: broke']);
	});
});

describe('reportNotice', () => {
	it.each([
		[
			'logs the detail when given one',
			{ id: 1 },
			1
		],
		[
			'logs nothing without a detail',
			undefined,
			0
		]
	])('%s', (
		_case,
		detail,
		logged
	) => {
		const notices = watchNotices();
		const log = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

		reportNotice('skipped', detail);

		expect(log).toHaveBeenCalledTimes(logged);
		expect(notices()).toEqual(['Mechanician: skipped']);
	});
});