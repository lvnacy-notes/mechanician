/** @file Tests the folder menu item and the naming of a new story. */
import type { Menu } from 'obsidian';
import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import {
	buildApp,
	fileOf,
	readNote
} from './fakes';
import { ChangesModal } from '../bestiary/creative/assets/ChangesModal';
import { StoryModal } from '../bestiary/creative/assets/StoryModal';
import { buildFolderMenu } from '../bestiary/core/jigs/folder-menu';
import { buildMenuEntry } from '../bestiary/creative/menu-create-story';
import { applyChanges } from '../bestiary/creative/jigs/apply-changes';
import { planStory } from '../bestiary/creative/jigs/plan-story';
import { storyNoteName } from '../bestiary/creative/jigs/story-note-name';
import { normalizeSettings } from '../settings/normalizeSettings';

/** Opens the menu of the folder holding a note, and clicks what it offers. */
async function choose(
	notes: Record<string, Record<string, unknown>>,
	anchor: string
) {
	const app = buildApp(notes);
	const open = vi.spyOn(StoryModal.prototype, 'open').mockImplementation(() => undefined);
	open.mockClear();
	const titles: string[] = [];
	let click: () => void = () => undefined;
	const item = {
		setTitle: (title: string) => {
			titles.push(title);
			return item;
		},
		setIcon: () => item,
		setSubmenu: () => ({ addItem: (build: (entry: unknown) => void) => build(item) }),
		onClick: (callback: () => void) => {
			click = callback;
			return item;
		}
	};
	const menu = { addItem: (build: (entry: typeof item) => void) => build(item) };
	const folder = fileOf(app, anchor).parent;
	if (!folder) {
		throw new Error('No folder.');
	}

	buildFolderMenu([buildMenuEntry(app, normalizeSettings({}))])(menu as unknown as Menu, folder);
	click();
	await new Promise((resolve) => setTimeout(resolve, 0));

	return { open, titles };
}

/** Plans a new story in `Tale` under a note name and title. */
function plan(notes: Record<string, Record<string, unknown>>) {
	const app = buildApp(notes);
	const folder = fileOf(app, 'Tale/README').parent;
	if (!folder) {
		throw new Error('No folder.');
	}
	const { result } = new StoryModal(app, { defaultName: folder.name, onSubmit: () => undefined });
	result.category = ['short-story'];
	result.titleAbbv = 'TL';
	result.filename = 'INDEX';
	result.title = 'The Well';

	return {
		app,
		changes: () => planStory({
			app,
			folder,
			storyNote: null,
			result,
			schema: {}
		})
	};
}

describe('folder menu', () => {
	it('creates a story inside a story', async () => {
		const { open, titles } = await choose({
			'Novel/Novel': { class: 'story', container: true },
			'Novel/Short/README': {}
		}, 'Novel/Short/README');

		expect(titles).toEqual(['Mechanician', 'Create story']);
		expect(open).toHaveBeenCalledOnce();
	});

	it('is absent on a folder holding another container', async () => {
		const { titles } = await choose({
			'Shelf/Shelf': { class: 'library', container: true }
		}, 'Shelf/Shelf');

		expect(titles).toEqual([]);
	});

	it('refuses a folder holding two containers', async () => {
		const { open } = await choose({
			'Tale/A': { class: 'story', container: true },
			'Tale/B': { class: 'story', container: true }
		}, 'Tale/A');

		expect(open).not.toHaveBeenCalled();
	});
});

describe('repair from the folder menu', () => {
	it('lists the changes to an incomplete story', async () => {
		const confirm = vi.spyOn(
			ChangesModal.prototype,
			'open'
		).mockImplementation(() => undefined);

		const { open } = await choose({
			'Tale/INDEX': {
				category: ['short-story'],
				class: 'story',
				container: true,
				'title-abbv': 'TL'
			}
		}, 'Tale/INDEX');

		expect(open).not.toHaveBeenCalled();
		expect(confirm).toHaveBeenCalledOnce();
	});

	it('is absent when Creative is off', () => {
		const addItem = vi.fn();
		const app = buildApp({ 'Tale/README': {} });
		const folder = fileOf(app, 'Tale/README').parent;
		const settings = normalizeSettings({ modules: { creative: false } });

		if (folder) {
			const handler = buildFolderMenu([buildMenuEntry(app, settings)]);
			handler({ addItem } as unknown as Menu, folder);
		}

		expect(addItem).not.toHaveBeenCalled();
	});
});

describe('shared submenu', () => {
	it('holds the items of every entry in one submenu', () => {
		const app = buildApp({ 'Tale/README': {} });
		const folder = fileOf(app, 'Tale/README').parent;
		const addItem = vi.fn();
		const entry = () => ({
			title: 'Create story',
			icon: 'book-open',
			onClick: () => undefined
		});

		if (folder) {
			buildFolderMenu([entry, entry])({ addItem } as unknown as Menu, folder);
		}

		expect(addItem).toHaveBeenCalledOnce();
	});
});

describe('new story names', () => {
	it('writes the chosen note name and title', async () => {
		const { app, changes } = plan({ 'Tale/README': {} });

		await applyChanges(await changes());

		expect(await readNote(app, 'Tale/INDEX'))
			.toMatchObject({ container: true, title: 'The Well' });
		expect((await readNote(app, 'Tale/final/final')).longform)
			.toMatchObject({ title: 'The Well' });
	});

	it('refuses a note name that is taken', async () => {
		const { changes } = plan({ 'Tale/INDEX': { class: 'story' }, 'Tale/README': {} });

		await expect(changes()).rejects.toThrow('already exists');
	});

	it('takes the folder name for a blank request', () => {
		expect(storyNoteName({ folderName: 'Tale', requested: ' ' })).toBe('Tale');
	});

	it('refuses a slash', () => {
		expect(() => storyNoteName({ folderName: 'Tale', requested: 'a/b' })).toThrow('slash');
	});
});