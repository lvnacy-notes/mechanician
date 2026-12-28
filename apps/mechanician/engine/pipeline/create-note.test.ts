/** @file Tests creating a note. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { createNote } from './create-note';
import { wasNoteCreated } from '../errors/note-created';
import { ClassRegistry } from '../registry/ClassRegistry';
import {
	buildApp,
	buildNote,
	buildRule,
	readNote,
	watchNotices
} from '../../test/fakes';

/** The fields of a note linking to `Old`. */
const fields = { class: 'scene', link: '[[Old]]' };

describe('createNote', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('writes the frontmatter and body to the note\'s path', async () => {
		const app = buildApp();
		await app.vault.createFolder('A');

		const { file } = await createNote(
			app,
			buildNote({ body: 'Text', folder: 'A' }),
			new ClassRegistry()
		);

		expect(file.path).toBe('A/New.md');
		expect(await app.vault.read(file)).toBe('---\nclass: scene\n---\n\nText');
	});

	it('leaves an existing note untouched', async () => {
		const app = buildApp({ New: { class: 'original' } });

		const creation = createNote(
			app,
			buildNote(),
			new ClassRegistry()
		);

		await expect(creation).rejects.toThrow('already exists');
		expect((await readNote(app, 'New')).class).toBe('original');
	});

	it.each([
		[
			'a strict rule cannot be planned',
			buildRule({ strict: true }),
			'Cannot resolve'
		],
		[
			'a rule reads a missing field',
			buildRule({ from: ['other'] }),
			'reads "other"'
		]
	])('writes nothing when %s', async (
		_case,
		rule,
		message
	) => {
		const app = buildApp();
		const note = buildNote({ fields, rules: [rule] });

		const error: unknown = await createNote(
			app,
			note,
			new ClassRegistry()
		).catch((thrown: unknown) => thrown);

		expect(String(error)).toContain(message);
		expect(wasNoteCreated(error)).toBe(false);
		expect(app.vault.getFileByPath('New.md')).toBeNull();
	});

	it('leaves a dropped link out of the note', async () => {
		const app = buildApp();
		watchNotices();

		await createNote(
			app,
			buildNote({ fields, rules: [buildRule()] }),
			new ClassRegistry()
		);

		expect((await readNote(app, 'New')).link).toBeFalsy();
	});

	it('reports a failed push and still runs postCreate', async () => {
		const app = buildApp({ Old: { class: 'scene', related: 'text' } });
		const postCreate = vi.fn(() => Promise.resolve());
		const notices = watchNotices();
		vi.spyOn(console, 'error').mockImplementation(() => undefined);

		const { accession } = await createNote(
			app,
			buildNote({
				fields,
				postCreate,
				rules: [buildRule()]
			}),
			new ClassRegistry()
		);

		expect(accession.failed).toHaveLength(1);
		expect(notices()[0]).toContain('failed push');
		expect(postCreate).toHaveBeenCalledOnce();
	});

	it('marks an error thrown after the note was written', async () => {
		const app = buildApp();
		const note = buildNote({ postCreate: () => Promise.reject(new Error('hook')) });

		const error: unknown = await createNote(
			app,
			note,
			new ClassRegistry()
		).catch((thrown: unknown) => thrown);

		expect(wasNoteCreated(error)).toBe(true);
	});
});