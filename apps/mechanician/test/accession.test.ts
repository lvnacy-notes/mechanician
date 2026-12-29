/** @file Tests Accession across a series of note creations. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import {
	buildApp,
	buildNote,
	buildRule,
	readNote,
	watchNotices
} from './fakes';
import { ClassRegistry, createNote } from '../engine';
import { claim } from '../rulebook';

/** A claim by which a new owner takes the items in its `possessions`. */
const ownership = {
	from: ['possessions'],
	into: 'possessor',
	recordIn: 'former-possessors',
	releaseFrom: 'possessions',
	strict: false,
	targetClass: ['artifact']
};

/**
 * Builds a person who holds the Ring.
 * @param filename The person's name.
 * @returns The note object.
 */
function ringBearer(filename: string) {
	return buildNote({
		fields: { class: 'person', possessions: ['[[Ring]]'] },
		filename,
		rules: [claim(ownership)]
	});
}

describe('Accession across creations', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('moves an item along a chain of owners, keeping the history', async () => {
		const app = buildApp({ Ring: { class: 'artifact' } });
		watchNotices();
		vi.spyOn(console, 'warn').mockImplementation(() => undefined);

		await createNote(
			app,
			ringBearer('Smeagol'),
			new ClassRegistry()
		);
		await createNote(
			app,
			ringBearer('Bilbo'),
			new ClassRegistry()
		);
		await createNote(
			app,
			ringBearer('Frodo'),
			new ClassRegistry()
		);

		expect(await readNote(app, 'Ring')).toEqual({
			'class': 'artifact',
			'former-possessors': ['[[Smeagol]]', '[[Bilbo]]'],
			'possessor': '[[Frodo]]'
		});
		expect((await readNote(app, 'Smeagol')).possessions).toEqual([]);
		expect((await readNote(app, 'Bilbo')).possessions).toEqual([]);
	});

	it('links to a note Obsidian has not indexed yet', async () => {
		const app = buildApp();
		vi.spyOn(app.metadataCache, 'getFileCache').mockReturnValue(null);
		const rule = buildRule({
			from: ['owner'],
			strict: true,
			targetClass: ['person'],
			targetField: 'items'
		});

		await createNote(
			app,
			buildNote({ fields: { class: 'person' }, filename: 'Ada' }),
			new ClassRegistry()
		);
		await createNote(
			app,
			buildNote({
				fields: { class: 'artifact', owner: '[[Ada]]' },
				filename: 'Ring',
				rules: [rule]
			}),
			new ClassRegistry()
		);

		expect((await readNote(app, 'Ada')).items).toEqual(['[[Ring]]']);
	});
});