/** @file Tests the Accession rule builders and rule patching. */
import {
	describe,
	expect,
	it
} from 'vitest';
import {
	carry,
	claim,
	link,
	patchRule
} from './rulebook';

describe('carry', () => {
	it('builds a list rule that copies a field through a hop', () => {
		const options = {
			field: 'authors',
			from: ['collections'],
			strict: true,
			targetClass: ['periodical'],
			through: 'periodical'
		};

		const rule = carry(options);

		expect(rule).toEqual({
			cardinality: 'many',
			from: ['collections'],
			id: 'collections.periodical:authors',
			strict: true,
			targetClass: ['periodical'],
			targetField: 'authors',
			through: 'periodical',
			values: { fields: ['authors'] }
		});
	});
});

describe('claim', () => {
	it('builds a single-link rule that may replace the held link', () => {
		const options = {
			from: ['possessions'],
			into: 'possessor',
			recordIn: 'former-possessors',
			releaseFrom: 'possessions',
			strict: false,
			targetClass: ['artifact']
		};

		const rule = claim(options);

		expect(rule).toEqual({
			cardinality: 'one',
			from: ['possessions'],
			id: 'possessions:possessor',
			onConflict: { recordIn: 'former-possessors', releaseFrom: 'possessions' },
			strict: false,
			targetClass: ['artifact'],
			targetField: 'possessor',
			values: 'self'
		});
	});
});

describe('link', () => {
	it('builds a list rule that pushes the new note and replaces nothing', () => {
		const options = {
			from: ['part-of'],
			into: 'membership',
			strict: true,
			targetClass: ['organization']
		};

		const rule = link(options);

		expect(rule).toEqual({
			cardinality: 'many',
			from: ['part-of'],
			id: 'part-of:membership',
			strict: true,
			targetClass: ['organization'],
			targetField: 'membership',
			values: 'self'
		});
	});

	it('shares no list with the options it was given', () => {
		const options = {
			from: ['authors'],
			into: 'works',
			strict: true,
			targetClass: ['author']
		};
		const rule = link(options);

		rule.from.push('interviewer');

		expect(options.from).toEqual(['authors']);
	});
});

describe('patchRule', () => {
	const rules = [
		link({
			from: ['authors'],
			into: 'works',
			strict: true,
			targetClass: ['author']
		}),
		link({
			from: ['collections'],
			into: 'works',
			strict: true,
			targetClass: ['collection']
		})
	];

	it('changes the named rule in a new list and keeps its id', () => {
		const patched = patchRule(rules, {
			id: 'authors:works',
			patch: (rule) => ({ from: [...rule.from, 'interviewer'] })
		});

		expect(patched[0]?.id).toBe('authors:works');
		expect(patched[0]?.from).toContain('interviewer');
		expect(patched[1]).toEqual(rules[1]);
		expect(rules[0]?.from).not.toContain('interviewer');
	});

	it('throws when the list has no rule with that id', () => {
		const patching = () => patchRule(rules, { id: 'allies:allies', patch: () => ({}) });

		expect(patching).toThrow('allies:allies');
	});
});
