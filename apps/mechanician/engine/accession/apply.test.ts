/** @file Tests performing the pushes of an Accession plan. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { applyAccession } from './apply';
import {
	buildApp,
	fileOf,
	readNote
} from '../../test/fakes';
import type { PlannedPush } from '../../types';

/**
 * Builds a plan of pushes into `Old`.
 * @param app The app.
 * @param pushes The parts of each push to replace.
 * @returns The plan.
 */
function planOf(
	app: ReturnType<typeof buildApp>,
	...pushes: Partial<PlannedPush>[]
) {
	return {
		dropped: [],
		pushes: pushes.map((push): PlannedPush => ({
			cardinality: 'one',
			ruleId: 'rule',
			strict: false,
			target: fileOf(app, 'Old'),
			targetField: 'owner',
			value: '[[New]]',
			...push
		})),
		skipped: []
	};
}

/** The conflict behavior of a transfer. */
const onConflict = { recordIn: 'former-owners', releaseFrom: 'items' };

describe('applyAccession', () => {
	it.each([
		[
			'appends to a list',
			'many',
			{},
			'pushed'
		],
		[
			'leaves a list naming the note',
			'many',
			{ owner: ['[[New]]'] },
			'unchanged'
		],
		[
			'writes an empty single link',
			'one',
			{},
			'pushed'
		]
	] as const)('%s', async (
		_case,
		cardinality,
		frontmatter,
		bucket
	) => {
		const app = buildApp({ Old: frontmatter });

		const result = await applyAccession(app, planOf(app, { cardinality }));

		expect(result[bucket]).toHaveLength(1);
		expect(result.failed).toEqual([]);
	});

	it.each([
		[
			'fails for a strict rule',
			true,
			1,
			0
		],
		[
			'skips for a lenient rule',
			false,
			0,
			1
		]
	])('%s when another value appeared', async (
		_case,
		strict,
		failed,
		skipped
	) => {
		const app = buildApp({ Old: { owner: '[[Other]]' } });

		const result = await applyAccession(app, planOf(app, { strict }));

		expect(result.failed).toHaveLength(failed);
		expect(result.skipped).toHaveLength(skipped);
		expect((await readNote(app, 'Old')).owner).toBe('[[Other]]');
	});

	it('records a failed push and carries on', async () => {
		const app = buildApp({ Old: { related: 'text' } });
		const plan = planOf(
			app,
			{ cardinality: 'many', targetField: 'related' },
			{}
		);

		const result = await applyAccession(app, plan);

		expect(result.failed[0]?.reason).toContain('is not a list');
		expect(result.pushed.map((push) => push.targetField)).toEqual(['owner']);
	});

	it('transfers a link, releasing the former holder', async () => {
		const app = buildApp({
			Old: { owner: '[[Smeagol]]' },
			Smeagol: { items: ['[[Old]]', '[[Fish]]'] }
		});

		const result = await applyAccession(app, planOf(app, { onConflict }));

		expect(await readNote(app, 'Old'))
			.toEqual({ 'former-owners': ['[[Smeagol]]'], 'owner': '[[New]]' });
		expect((await readNote(app, 'Smeagol')).items).toEqual(['[[Fish]]']);
		expect(result.transferred).toHaveLength(1);
		expect(result.failed).toEqual([]);
	});

	it('neither records nor releases a previous value naming no note', async () => {
		const app = buildApp({ Old: { owner: 'a stranger' } });

		const result = await applyAccession(app, planOf(app, { onConflict }));

		expect(await readNote(app, 'Old')).toEqual({ owner: '[[New]]' });
		expect(result.failed).toEqual([]);
	});

	it('reports a transfer whose release fails', async () => {
		const app = buildApp({ Old: { owner: '[[Smeagol]]' }, Smeagol: { items: 'text' } });

		const result = await applyAccession(app, planOf(app, { onConflict }));

		expect(result.transferred).toHaveLength(1);
		expect(result.failed[0]?.reason).toContain('was transferred, but not removed');
	});
});