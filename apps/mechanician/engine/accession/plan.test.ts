/** @file Tests the planning of an Accession pass. */
import {
	describe,
	expect,
	it
} from 'vitest';
import type { AccessionRule, FrontmatterValue } from '@lvnacy/mechanician-pact';
import { planAccession, withoutDropped } from './plan';
import {
	buildApp,
	buildNote,
	buildRule
} from '../../test/fakes';

/** A single-link rule writing into `successor`. */
const single = buildRule({ cardinality: 'one', targetField: 'successor' });

/**
 * Plans rules for a new note.
 * @param app The app.
 * @param rules The rules.
 * @param fields The new note's fields.
 * @param filename The new note's name.
 * @returns The plan.
 */
function plan(
	app: ReturnType<typeof buildApp>,
	rules: AccessionRule[],
	fields: Record<string, FrontmatterValue> = { link: '[[Old]]' },
	filename = 'New'
) {
	return planAccession(
		app,
		buildNote({ fields, filename }),
		`${ filename }.md`,
		new Set(Object.keys(fields)),
		rules
	);
}

describe('planAccession', () => {
	it('plans one push for a target linked twice', () => {
		const app = buildApp({ Old: { class: 'scene' } });

		const result = plan(
			app,
			[buildRule()],
			{ link: ['[[Old]]', '[[Old|again]]'] }
		);

		expect(result.pushes.map((push) => [push.target.path, push.value]))
			.toEqual([['Old.md', '[[New]]']]);
	});

	it('follows the through field to the notes it names', () => {
		const app = buildApp({ Mid: { next: '[[Old]]' }, Old: { class: 'scene' } });

		const result = plan(
			app,
			[buildRule({ through: 'next' })],
			{ link: '[[Mid]]' }
		);

		expect(result.pushes.map((push) => push.target.path)).toEqual(['Old.md']);
	});

	it('plans nothing from a field the class does not have', () => {
		const app = buildApp({ Old: { class: 'scene' } });

		const result = plan(app, [buildRule({ from: ['other'] })]);

		expect(result.pushes).toEqual([]);
	});

	it.each([
		[
			'another class',
			{ class: 'person' },
			'class "person"'
		],
		[
			'no class',
			{},
			'no class'
		]
	])('refuses a target with %s', (
		_case,
		frontmatter,
		message
	) => {
		const app = buildApp({ Old: frontmatter });

		const lenient = plan(app, [buildRule()]);

		expect(lenient.pushes).toEqual([]);
		expect(lenient.skipped[0]?.reason).toContain(message);
		expect(() => plan(app, [buildRule({ strict: true })])).toThrow(message);
	});

	it('throws for a strict rule that meets a link naming no note', () => {
		const app = buildApp();

		expect(() => plan(app, [buildRule({ strict: true })])).toThrow('Cannot resolve');
	});

	it('drops and reports a link naming no note in a lenient rule', () => {
		const app = buildApp();

		const result = plan(app, [buildRule()]);

		expect(result.dropped).toEqual([{ field: 'link', link: '[[Old]]' }]);
		expect(result.skipped).toHaveLength(1);
	});

	it('pushes the bare names of the notes in the values fields', () => {
		const app = buildApp({ Ada: {}, Old: { class: 'scene' } });

		const result = plan(
			app,
			[buildRule({ values: { fields: ['authors'] } })],
			{ authors: ['[[Ada|A]]', '[[Ada]]'], link: '[[Old]]' }
		);

		expect(result.pushes.map((push) => push.value)).toEqual(['[[Ada]]']);
	});

	it('checks the values fields even when the rule reaches no target', () => {
		const app = buildApp();
		const rule = buildRule({ strict: true, values: { fields: ['authors'] } });

		expect(() => plan(
			app,
			[rule],
			{ authors: '[[Nobody]]', link: '' }
		)).toThrow('Nobody');
	});

	it('refuses to push a link holding a #', () => {
		const app = buildApp({ Old: { class: 'scene' } });

		expect(() => plan(
			app,
			[buildRule()],
			{ link: '[[Old]]' },
			'Vol #2'
		)).toThrow('cannot contain "#"');
	});

	it('refuses several values for a single-link field', () => {
		const app = buildApp({
			A: {},
			B: {},
			Old: { class: 'scene' }
		});
		const rule = { ...single, values: { fields: ['authors'] } };

		const result = plan(
			app,
			[rule],
			{ authors: ['[[A]]', '[[B]]'], link: '[[Old]]' }
		);

		expect(result.pushes).toEqual([]);
		expect(result.skipped[0]?.reason).toContain('holds one link');
	});

	it('refuses several values even when the rule reaches no target', () => {
		const app = buildApp({ A: {}, B: {} });
		const rule = {
			...single,
			strict: true,
			values: { fields: ['authors'] }
		};

		const planning = () => plan(
			app,
			[rule],
			{ authors: ['[[A]]', '[[B]]'] }
		);

		expect(planning).toThrow('holds one link');
	});

	it.each([
		['another note', '[[Other]]'],
		['a value that is not text', 7],
		['a list', []]
	])('refuses a single-link field holding %s', (_case, successor) => {
		const app = buildApp({ Old: { class: 'scene', successor } });

		const lenient = plan(app, [single]);

		expect(lenient.pushes).toEqual([]);
		expect(() => plan(app, [{ ...single, strict: true }])).toThrow('already holds');
	});

	it.each([
		['is empty', ''],
		['already names the note', '[[New|alias]]']
	])('plans a single link when the field %s', (_case, successor) => {
		const app = buildApp({ Old: { class: 'scene', successor } });

		const result = plan(app, [single]);

		expect(result.pushes).toHaveLength(1);
	});

	it('plans over another note when the rule declares onConflict', () => {
		const app = buildApp({ Old: { class: 'scene', successor: '[[Other]]' } });
		const rule = { ...single, onConflict: { releaseFrom: 'items' } };

		const result = plan(app, [rule]);

		expect(result.pushes).toHaveLength(1);
	});

	it('lets only the first of two rules claim a field for different notes', () => {
		const app = buildApp({ Ada: {}, Old: { class: 'scene' } });
		const second: AccessionRule = {
			...single,
			id: 'second',
			values: { fields: ['authors'] }
		};

		const result = plan(
			app,
			[single, second],
			{ authors: '[[Ada]]', link: '[[Old]]' }
		);

		expect(result.pushes.map((push) => push.value)).toEqual(['[[New]]']);
		expect(result.skipped.map((skip) => skip.ruleId)).toEqual(['second']);
	});
});

describe('withoutDropped', () => {
	const dropped = [{ field: 'link', link: '[[Nobody]]' }];

	it.each([
		[
			'shortens a list',
			['[[Ada]]', '[[Nobody]]'],
			['[[Ada]]']
		],
		[
			'empties a text value',
			'[[Nobody]]',
			''
		]
	])('%s by the dropped links', (
		_case,
		value,
		expected
	) => {
		const result = withoutDropped(
			'link',
			value,
			dropped
		);

		expect(result).toEqual(expected);
	});

	it('leaves a field that lost nothing', () => {
		const result = withoutDropped(
			'editor',
			'[[Nobody]]',
			dropped
		);

		expect(result).toBe('[[Nobody]]');
	});
});