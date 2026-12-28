/** @file Tests running rules for a note that already exists. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { runAccession } from './run-accession';
import {
	buildApp,
	buildNote,
	buildRule,
	readNote
} from '../../test/fakes';

/** A note linking to two others. */
const source = buildNote({ fields: { link: ['[[A]]', '[[B]]'] } });

describe('runAccession', () => {
	it('pushes into the targets', async () => {
		const app = buildApp({ A: { class: 'scene' }, B: { class: 'scene' } });

		const result = await runAccession(
			app,
			source,
			[buildRule()]
		);

		expect(result.pushed).toHaveLength(2);
		expect((await readNote(app, 'A')).related).toEqual(['[[New]]']);
	});

	it('pushes nothing when a strict rule cannot be planned', async () => {
		const app = buildApp({ A: { class: 'scene' } });

		const run = runAccession(
			app,
			source,
			[buildRule({ strict: true })]
		);

		await expect(run).rejects.toThrow('Cannot resolve');
		expect((await readNote(app, 'A')).related).toBeUndefined();
	});

	it('throws after the pass, naming what landed, when a push fails', async () => {
		const app = buildApp({ A: { class: 'scene', related: 'text' }, B: { class: 'scene' } });

		const run = runAccession(
			app,
			source,
			[buildRule()]
		);

		await expect(run).rejects.toMatchObject({
			landed: [{ targetPath: 'B.md' }],
			name: 'AccessionError'
		});
	});

	it('validates the rules it is given', async () => {
		const run = runAccession(
			buildApp(),
			source,
			[buildRule({ id: '' })]
		);

		await expect(run).rejects.toThrow('non-empty "id"');
	});
});