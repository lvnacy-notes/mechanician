/** @file Tests creating notes from end to end, with Accession between them. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	ClassInstance,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { createNote } from './create-note';

/** A vault that stores written notes and never indexes their frontmatter. */
function vault() {
	const notes = new Map<string, { basename: string; path: string }>();
	const written = new Map<string, Record<string, unknown>>();
	const app = {
		fileManager: { processFrontMatter: (
			file: { basename: string },
			change: (data: unknown) => void
		) => {
			change(written.get(file.basename));
			return Promise.resolve();
		} },
		metadataCache: {
			getFileCache: () => null,
			getFirstLinkpathDest: (name: string) => notes.get(name) ?? null
		},
		vault: {
			create: (path: string) => {
				const basename = path.replace(/\.md$/, '');
				const file = { basename, path };
				notes.set(basename, file);
				written.set(basename, {});
				return Promise.resolve(file);
			},
			getAbstractFileByPath: () => null
		}
	} as unknown as App;
	return {
		app,
		written
	};
}

/**
 * Builds a note object.
 * @param filename The note name.
 * @param fields The frontmatter fields.
 * @param rules The class's Accession rules.
 * @param postCreate The hook run after creation.
 */
function note(
	filename: string,
	fields: Record<string, FrontmatterValue>,
	rules: AccessionRule[] = [],
	postCreate = () => Promise.resolve()
): ClassInstance {
	class Note {
		static classValue = 'note';
		static fieldLayout = () => Object.keys(fields).map((key) => ({ key }));
		static accessionRules = () => rules;
		filename = filename;
		folder = '';
		fieldValue = (key: string) => fields[key];
		getBody = () => '';
		postCreate = postCreate;
	}
	return new Note();
}

/** A rule pushing a new item into its owner's `possessions`. */
const rule: AccessionRule = {
	cardinality: 'many',
	id: 'successor',
	from: ['possessor'],
	strict: true,
	targetClass: ['person'],
	targetField: 'possessions',
	values: 'self'
};

describe('createNote', () => {
	it('links to a note created a moment earlier', async () => {
		const { app, written } = vault();

		await createNote(app, note('Ada', { class: 'person' }));
		await createNote(app, note(
			'Ring',
			{
				class: 'artifact',
				possessor: '[[Ada]]'
			},
			[rule]
		));

		expect(written.get('Ada')?.possessions).toEqual(['[[Ring]]']);
	});

	it('finishes creating the note when a push fails', async () => {
		const {
			app,
			written
		} = vault();
		const postCreate = vi.fn(() => Promise.resolve());
		await createNote(app, note('Ada', { class: 'person' }));
		written.set('Ada', { possessions: 'text' });

		const { accession } = await createNote(app, note(
			'Ring',
			{
				class: 'artifact',
				possessor: '[[Ada]]'
			},
			[rule],
			postCreate
		));

		expect(accession.failed).toHaveLength(1);
		expect(postCreate).toHaveBeenCalledOnce();
	});

	it('rejects a rule that reads a field the class does not have', async () => {
		const {
			app,
			written
		} = vault();

		await expect(createNote(app, note(
			'Ring',
			{ class: 'artifact' },
			[rule]
		))).rejects.toThrow('reads "possessor"');
		expect(written.size).toBe(0);
	});
});
