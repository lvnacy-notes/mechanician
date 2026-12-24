/** @file Tests Accession into single-link and list fields. */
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
import { applyAccession } from './apply';
import { planAccession } from './plan';
import { assertAccessionRules } from './validate-rule';

/**
 * A rule that pushes the new note into the `successor`
 * field of the note named in `predecessor`.
 */
const rule: AccessionRule = {
	cardinality: 'one',
	id: 'successor',
	from: ['predecessor'],
	strict: true,
	targetClass: ['scene'],
	targetField: 'successor',
	values: 'self',
};

/** A note object whose `predecessor` links to `Old`. */
const source = {
	filename: 'New',
	fieldValue: () => '[[Old]]'
} as unknown as ClassInstance;

/**
 * Builds an app holding one note, `Old`.
 * @param frontmatter The frontmatter of `Old`.
 */
function appWith(frontmatter: Record<string, unknown>): App {
	const file = {
		basename: 'Old',
		path: 'Old.md'
	};
	return {
		fileManager: { processFrontMatter: (
			_file: unknown,
			change: (data: Record<string, unknown>) => void
		) => {
			change(frontmatter);
			return Promise.resolve();
		}},
		metadataCache: {
			getFileCache: () => ({ frontmatter }),
			getFirstLinkpathDest: () => file,
		}
	} as unknown as App;
}

/** Plans the rules against an app. */
function plan(app: App, rules: AccessionRule[]) {
	return planAccession(
		app,
		source,
		'New.md',
		new Set(['predecessor']),
		rules
	);
}

describe('single-link Accession', () => {
	it.each([
		undefined,
		null,
		''
	])('writes text into a field holding %j', async (successor) => {
		const data = {
			class: 'scene',
			successor
		};
		const app = appWith(data);

		await applyAccession(
			app,
			plan(
				app,
				[rule]
			)
		);

		expect(data.successor).toBe('[[New]]');
	});

	it('leaves a field already naming the note', async () => {
		const data = {
			class: 'scene',
			successor: '[[New|alias]]'
		};
		const app = appWith(data);

		const result = await applyAccession(
			app,
			plan(
				app,
				[rule]
			)
		);

		expect(data.successor).toBe('[[New|alias]]');
		expect(result.unchanged).toHaveLength(1);
	});

	it('throws in planning for a strict rule when another note is named', () => {
		const app = appWith({
			class: 'scene',
			successor: '[[Other]]'
		});

		expect(() => plan(
			app,
			[rule]
		)).toThrow('already holds something else');
	});

	it('skips for a lenient rule when another note is named', () => {
		const app = appWith({
			class: 'scene',
			successor: '[[Other]]'
		});
		const planned = plan(
			app,
			[{
				...rule,
				strict: false
			}]
		);

		expect(planned.pushes).toEqual([]);
		expect(planned.skipped).toHaveLength(1);
	});

	it.each([
		true,
		false
	])('never overwrites a value that appears after planning (strict: %j)', async (strict) => {
		const data: Record<string, unknown> = { class: 'scene' };
		const app = appWith(data);
		const planned = plan(
			app,
			[{
				...rule,
				strict
			}]
		);
		data.successor = '[[Other]]';

		const result = await applyAccession(
			app,
			planned
		);

		expect(result.failed).toHaveLength(strict ? 1 : 0);
		expect(result.skipped).toHaveLength(strict ? 0 : 1);
		expect(data.successor).toBe('[[Other]]');
	});

	it('rejects a list in a single-link field', async () => {
		const app = appWith({
			class: 'scene',
			successor: []
		});

		const result = await applyAccession(
			app,
			plan(
				app,
				[rule]
			)
		);

		expect(result.failed[0]?.reason).toContain('is a list');
	});

	it('rejects one target field declared with both cardinalities', () => {
		expect(() => assertAccessionRules([rule, {
			...rule,
			id: 'second',
			cardinality: 'many'
		}], 'Scene')).toThrow('both cardinalities');
	});

	it('rejects a rule without a cardinality', () => {
		expect(() => assertAccessionRules(
			[{
				...rule,
				cardinality: undefined
			}],
			'Scene'
		)).toThrow('cardinality');
	});
});