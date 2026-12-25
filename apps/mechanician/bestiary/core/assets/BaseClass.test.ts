/** @file Tests the static helpers of `BaseClass`. */
import type {
	App,
	TFile
} from 'obsidian';
import {
	describe,
	expect,
	it
} from 'vitest';
import { BaseClass } from './BaseClass';
import { rememberFrontmatter } from '../../../engine';

/**
 * Builds an app whose metadata cache holds the given frontmatter.
 * @param frontmatter The cached frontmatter, or `undefined` when not indexed.
 * @returns The app.
 */
function appWith(frontmatter?: Record<string, unknown>): App {
	const cache = frontmatter ? { frontmatter } : null;
	return { metadataCache: { getFileCache: () => cache } } as unknown as App;
}

describe('BaseClass.findIdentityAffiliation', () => {
	it.each([
		[
			[
				'era.old',
				'world.one',
				'world.two'
			],
			'world.one'
		],
		['world.solo', 'world.solo'],
		[['era.old'], undefined],
		[undefined, undefined]
	])('reads %j', (affiliations, expected) => {
		expect(BaseClass.findIdentityAffiliation(
			appWith({ affiliations }),
			{} as TFile,
			['world.']
		)).toBe(expected);
	});

	it('reads a note Obsidian has not indexed yet', () => {
		const file = {} as TFile;
		rememberFrontmatter(
			file,
			{ affiliations: ['world.new'] }
		);

		expect(BaseClass.findIdentityAffiliation(
			appWith(),
			file,
			['world.']
		)).toBe('world.new');
	});
});