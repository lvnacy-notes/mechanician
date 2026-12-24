/** @file Tests the frontmatter block builder. */

import { parseYaml } from 'obsidian';
import {
	describe,
	expect,
	it,
} from 'vitest';

import { buildFrontmatterBlock } from './build-frontmatter-block';

import type { FrontmatterValue } from '@lvnacy/mechanician-pact';

/** Parses the YAML between a block's delimiters. */
function parseBlock(block: string): unknown {
	return parseYaml(block.split('\n').slice(
		1,
		-1
	).join('\n'));
}

describe('buildFrontmatterBlock', () => {
	it.each([
		'Smith: Sons',
		'- dash',
		'true',
		'007',
		'"Quoted" title',
		'{x}',
		'*star',
		'[[Note]]',
		'first\nsecond',
	])('round-trips the string %j', (value) => {
		expect(parseBlock(buildFrontmatterBlock({ field: value }))).toEqual({ field: value });
	});

	it('round-trips lists, mappings, numbers, and booleans', () => {
		const fields = {
			list: [
				'a: b',
				'[[Note]]'
			],
			longform: {
				scenes: ['one'],
				title: 'x: y'
			},
			number: 3,
			toggle: false,
		};

		expect(parseBlock(buildFrontmatterBlock(fields))).toEqual(fields);
	});

	it('renders empty values as bare keys in insertion order', () => {
		expect(buildFrontmatterBlock({
			a: '',
			b: [],
			c: null,
			d: undefined,
			e: {},
		})).toBe('---\na:\nb:\nc:\nd:\ne:\n---');
	});

	it.each<Record<string, FrontmatterValue>>([
		{ field: 'Vol #2' },
		{ field: [
			'ok',
			'#tag'
		] },
		{ field: { child: '#x' } },
		{ field: { '#child': 'x' } },
		{ '#field': 'x' },
	])('throws on a # in %j', (fields) => {
		expect(() => buildFrontmatterBlock(fields)).toThrow('cannot contain "#"');
	});

	it('throws on a nested list', () => {
		expect(() => buildFrontmatterBlock({ field: [['a']] })).toThrow('holds a value');
	});
});