/** @file Tests writing links into frontmatter fields. */
import {
	describe,
	expect,
	it
} from 'vitest';
import {
	mergeLinkIntoFrontmatterArray,
	removeLinkFromFrontmatterArray,
	setLinkInFrontmatter,
	transferLinkInFrontmatter
} from './merge-link';
import {
	buildApp,
	fileOf,
	readNote
} from '../../test/fakes';

/**
 * Builds a vault holding one note, `Old`.
 * @param frontmatter The note's frontmatter.
 * @returns The app and the note.
 */
function oldNote(frontmatter: Record<string, unknown>) {
	const app = buildApp({ Old: frontmatter });
	return { app, file: fileOf(app, 'Old') };
}

describe('mergeLinkIntoFrontmatterArray', () => {
	it('does not repeat a note linked another way', async () => {
		const { app, file } = oldNote({ related: ['[[folder/New|alias]]'] });

		const added = await mergeLinkIntoFrontmatterArray(
			app,
			file,
			'related',
			'[[New]]'
		);

		expect(added).toBe(false);
		expect((await readNote(app, 'Old')).related).toEqual(['[[folder/New|alias]]']);
	});

	it('turns a field holding an empty string into a list', async () => {
		const { app, file } = oldNote({ related: '' });

		await mergeLinkIntoFrontmatterArray(
			app,
			file,
			'related',
			'[[New]]'
		);

		expect((await readNote(app, 'Old')).related).toEqual(['[[New]]']);
	});

	it('refuses a field that is not a list', async () => {
		const { app, file } = oldNote({ related: 'text' });

		const merge = mergeLinkIntoFrontmatterArray(
			app,
			file,
			'related',
			'[[New]]'
		);

		await expect(merge).rejects.toThrow('is not a list');
		expect((await readNote(app, 'Old')).related).toBe('text');
	});
});

describe('setLinkInFrontmatter', () => {
	it.each([
		[
			'writes an empty field',
			'',
			'added'
		],
		[
			'leaves a field naming the note',
			'[[New|alias]]',
			'unchanged'
		],
		[
			'leaves a field naming another',
			'[[Other]]',
			'conflict'
		]
	])('%s', async (
		_case,
		owner,
		expected
	) => {
		const { app, file } = oldNote({ owner });

		const outcome = await setLinkInFrontmatter(
			app,
			file,
			'owner',
			'[[New]]'
		);

		expect(outcome).toBe(expected);
	});

	it('refuses a list', async () => {
		const { app, file } = oldNote({ owner: [] });

		const write = setLinkInFrontmatter(
			app,
			file,
			'owner',
			'[[New]]'
		);

		await expect(write).rejects.toThrow('is a list');
	});
});

describe('transferLinkInFrontmatter', () => {
	it.each([
		[
			'fills an empty field',
			'',
			'added'
		],
		[
			'leaves a field naming the note',
			'[[New]]',
			'unchanged'
		],
		[
			'leaves a value that is not text',
			7,
			'conflict'
		],
		[
			'replaces another value',
			'[[Other]]',
			'transferred'
		]
	])('%s', async (
		_case,
		owner,
		expected
	) => {
		const { app, file } = oldNote({ owner });

		const result = await transferLinkInFrontmatter(
			app,
			file,
			'owner',
			'[[New]]'
		);

		expect(result.outcome).toBe(expected);
	});

	it('does not record the same holder twice in a row', async () => {
		const { app, file } = oldNote({ former: ['[[Other]]'], owner: '[[Other]]' });

		await transferLinkInFrontmatter(
			app,
			file,
			'owner',
			'[[New]]',
			'former'
		);

		expect((await readNote(app, 'Old')).former).toEqual(['[[Other]]']);
	});

	it('changes nothing when the record field is not a list', async () => {
		const { app, file } = oldNote({ former: 'text', owner: '[[Other]]' });

		const transfer = transferLinkInFrontmatter(
			app,
			file,
			'owner',
			'[[New]]',
			'former'
		);

		await expect(transfer).rejects.toThrow('is not a list');
		expect((await readNote(app, 'Old')).owner).toBe('[[Other]]');
	});

	it('refuses a list', async () => {
		const { app, file } = oldNote({ owner: [] });

		const transfer = transferLinkInFrontmatter(
			app,
			file,
			'owner',
			'[[New]]'
		);

		await expect(transfer).rejects.toThrow('is a list');
	});
});

describe('removeLinkFromFrontmatterArray', () => {
	it('removes every entry naming the note', async () => {
		const { app, file } = oldNote({
			items: [
				'[[Ring]]',
				'[[a/Ring|x]]',
				'[[Fish]]'
			]
		});

		await removeLinkFromFrontmatterArray(
			app,
			file,
			'items',
			'Ring'
		);

		expect((await readNote(app, 'Old')).items).toEqual(['[[Fish]]']);
	});

	it('does nothing to a missing field', async () => {
		const { app, file } = oldNote({});

		await removeLinkFromFrontmatterArray(
			app,
			file,
			'items',
			'Ring'
		);

		expect((await readNote(app, 'Old')).items).toBeUndefined();
	});

	it('refuses a field that is not a list', async () => {
		const { app, file } = oldNote({ items: 'text' });

		const removal = removeLinkFromFrontmatterArray(
			app,
			file,
			'items',
			'Ring'
		);

		await expect(removal).rejects.toThrow('is not a list');
	});
});