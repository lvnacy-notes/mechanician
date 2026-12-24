/** @file Tests links that name no note. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	ClassInstance
} from '@lvnacy/mechanician-pact';
import {
	describe,
	expect,
	it,
} from 'vitest';
import {
	planAccession,
	withoutDropped
} from './plan';

/** A lenient rule pushing the new note into the works of each author. */
const rule: AccessionRule = {
	cardinality: 'many',
	id: 'dead-link',
	from: ['authors'],
	strict: false,
	targetClass: ['person'],
	targetField: 'works',
	values: 'self',
};

/** An app holding one note, `Ada`. */
const app = { metadataCache: {
	getFileCache: () => ({ frontmatter: { class: 'person' } }),
	getFirstLinkpathDest: (name: string) => name === 'Ada' ? {
		basename: name,
		path: name
	} : null
} } as unknown as App;

/** A note object whose `authors` names one real note and one missing one. */
const source = {
	filename: 'New',
	fieldValue: () => [
		'[[Ada]]',
		'[[Nobody]]'
	]
} as unknown as ClassInstance;

/** Plans a rule for the note object. */
function plan(rules: AccessionRule[]) {
	return planAccession(
		app,
		source,
		'New.md',
		new Set(['authors']),
		rules
	);
}

describe('a link that names no note', () => {
	it('fails a strict rule', () => {
		expect(() => plan([{
			...rule,
			strict: true
		}])).toThrow('Nobody');
	});

	it('is dropped from the field and reported by a lenient rule', () => {
		const planned = plan([rule]);

		expect(withoutDropped(
			'authors',
			[
				'[[Ada]]',
				'[[Nobody]]'
			],
			planned.dropped
		)).toEqual(['[[Ada]]']);
		expect(withoutDropped(
			'editor',
			'[[Nobody]]',
			planned.dropped
		)).toBe('[[Nobody]]');
		expect(planned.pushes).toHaveLength(1);
		expect(planned.skipped).toHaveLength(1);
	});

	it('is caught in a values field even when the rule reaches no target', () => {
		const values: AccessionRule = {
			...rule,
			from: ['missing'],
			strict: true,
			values: { fields: ['authors'] },
		};

		expect(() => plan([values])).toThrow('Nobody');
	});
});