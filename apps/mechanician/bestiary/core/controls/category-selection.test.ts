import {
	describe,
	expect,
	it
} from 'vitest';
import {
	addCategoryValues,
	offeredCategoryValues,
	removeCategoryValue
} from './category-selection';

const GROUPS = [
	{ pickOne: true, values: ['political', 'religious'] },
	{ requires: 'religious', values: ['cult', 'denomination'] }
];

describe('category selection', () => {
	it('offers a dependent group only while its value is chosen', () => {
		expect(offeredCategoryValues(GROUPS, [])).toEqual(['political', 'religious']);
		expect(offeredCategoryValues(GROUPS, ['religious'])).toEqual(['cult', 'denomination']);
	});

	it('removes dependent values with the value they require', () => {
		expect(removeCategoryValue(
			GROUPS,
			['religious', 'cult'],
			'religious'
		)).toEqual([]);
	});

	it('joins additions to a lone group and otherwise groups them apart', () => {
		const lone = [{ pickOne: true, values: ['novel'] }];

		expect(addCategoryValues(lone, ['epic'])).toEqual([
			{ pickOne: true, values: ['novel', 'epic'] }
		]);
		expect(addCategoryValues(GROUPS, ['epic'])).toHaveLength(3);
		expect(addCategoryValues(lone, ['novel'])).toBe(lone);
	});
});
