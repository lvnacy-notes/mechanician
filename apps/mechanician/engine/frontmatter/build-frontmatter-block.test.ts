/** @file Tests the frontmatter block builder. */
import { parseYaml } from 'obsidian';
import type { FrontmatterValue } from '@lvnacy/mechanician-pact';
import {
	describe,
	expect,
	it
} from 'vitest';
import { buildFrontmatterBlock } from './build-frontmatter-block';

describe('buildFrontmatterBlock', () => {
	it('writes values that read back unchanged', () => {
		const fields = {
			list: ['a: b', '[[Note]]'],
			longform: { scenes: ['one'], title: 'x: y' },
			toggle: false
		};

		const block = buildFrontmatterBlock(fields);

		expect(parseYaml(block.split('\n').slice(1, -1).join('\n'))).toEqual(fields);
	});

	it('renders empty values as bare keys in insertion order', () => {
		const fields = {
			a: '',
			b: [],
			c: null,
			d: undefined,
			e: {}
		};

		const block = buildFrontmatterBlock(fields);

		expect(block).toBe('---\na:\nb:\nc:\nd:\ne:\n---');
	});

	it.each<[string, Record<string, FrontmatterValue>]>([
		['a key', { '#field': 'x' }],
		['a value', { field: 'Vol #2' }],
		['a list item', { field: ['ok', '#tag'] }],
		['a nested mapping', { field: { child: '#x' } }]
	])('throws on a # in %s', (_case, fields) => {
		expect(() => buildFrontmatterBlock(fields)).toThrow('cannot contain "#"');
	});

	it('throws on a list holding a list', () => {
		expect(() => buildFrontmatterBlock({ field: [['a']] })).toThrow('holds a value');
	});
});