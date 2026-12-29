/** @file Tests the check on a value holding free text or a wikilink. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { assertLinkResolves } from './assert-link-resolves';
import { buildApp } from '../../test/fakes';

describe('assertLinkResolves', () => {
	it.each([
		['free text', 'Forged in [[Nowhere]] by hand'],
		['a link to a note', '[[Old]]']
	])('accepts %s', (_case, value) => {
		const app = buildApp({ Old: {} });

		const check = () => assertLinkResolves(
			app,
			'New.md',
			value
		);

		expect(check).not.toThrow();
	});

	it('throws for a link naming no note', () => {
		const app = buildApp();

		const check = () => assertLinkResolves(
			app,
			'New.md',
			'[[Nobody]]'
		);

		expect(check).toThrow('Cannot resolve');
	});
});
