/** @file Tests the layout of the Entity table queries. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { affiliationsTable, possessionTables } from './entity-tables';

describe('Entity tables', () => {
	it('puts each column, condition, and sort key on its own line', () => {
		const lines = affiliationsTable().split('\n');

		expect(lines.filter((line) => /^\S/.test(line))).toEqual([
			'```dataview',
			'TABLE without ID',
			'WHERE',
			'AND',
			'SORT',
			'```'
		]);
	});

	it('gives both tables of a pair the same columns and order', () => {
		const blocks = possessionTables().match(/```dataview[^`]+```/g) ?? [];

		const [own, counterpart] = blocks.map((block) => block.replace(/WHERE\n.+\n/, ''));

		expect(counterpart).toBe(own);
	});
});
