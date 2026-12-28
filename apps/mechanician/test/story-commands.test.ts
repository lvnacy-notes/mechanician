/** @file Tests creating, repairing, and extending a story. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { buildApp, fileOf } from './fakes';
import { ManuscriptModal } from '../bestiary/creative/assets/ManuscriptModal';
import { StoryModal } from '../bestiary/creative/assets/StoryModal';
import { applyChanges } from '../bestiary/creative/utils/apply-changes';
import { planStage } from '../bestiary/creative/utils/plan-stage';
import { planStory } from '../bestiary/creative/utils/plan-story';
import { createSceneTemplates } from '../bestiary/creative/utils/scene-templates';
import { getStoryStages } from '../bestiary/creative/utils/story-stages';
import { toStoryTag } from '../bestiary/creative/utils/story-tag';
import { readFrontmatter } from '../engine';

/** Creates a story in a `Tale` folder. */
async function create(category = 'short-story') {
	const app = buildApp({ 'Tale/README': {} });
	const folder = fileOf(app, 'Tale/README').parent;
	if (!folder) {
		throw new Error('No folder.');
	}
	const { result } = new StoryModal(app, { onSubmit: () => undefined });
	result.category = [category];
	result.titleAbbv = 'TL';
	await applyChanges(await planStory({
		app,
		folder,
		storyNote: null,
		result,
		schema: {}
	}));
	const storyNote = fileOf(app, 'Tale/Tale');
	const repair = () => planStory({
		app,
		folder,
		storyNote,
		result: null,
		schema: {}
	});
	const add = (stage: string) => {
		const request = new ManuscriptModal(app, { onSubmit: () => undefined }).result;
		request.stage = stage;
		return planStage({
			app,
			storyNote,
			result: request,
			schema: undefined
		});
	};
	const stages = () => getStoryStages(readFrontmatter(app, storyNote));
	return {
		add,
		app,
		repair,
		stages,
		storyNote
	};
}

describe('toStoryTag', () => {
	it('drops punctuation', () => {
		expect(toStoryTag("The Devil's Well: Part 2!")).toBe('the-devils-well-part-2');
	});

	it('refuses a title of digits', () => {
		expect(() => toStoryTag('1984')).toThrow('valid tag');
	});
});

describe('planStory', () => {
	it('changes nothing on a second run', async () => {
		const { repair } = await create();

		expect(await repair()).toEqual([]);
	});

	it('adds the stages of a new category before final', async () => {
		const {
			app,
			repair,
			stages,
			storyNote
		} = await create();
		await app.fileManager.processFrontMatter(storyNote, (data: Record<string, unknown>) => {
			data.category = ['novel'];
		});

		await applyChanges(await repair());

		expect(stages()).toEqual([
			'shitty-first-draft',
			'1st-edit',
			'2nd-edit',
			'3rd-edit',
			'final'
		]);
		expect(await repair()).toEqual([]);
	});

	it('keeps prose outside the markers', async () => {
		const {
			app,
			repair,
			storyNote
		} = await create();
		await app.vault.process(storyNote, (content) => `${ content }\n\nMy notes.\n`);

		await applyChanges(await repair());

		expect(await app.vault.read(storyNote)).toContain('My notes.');
	});

	it('refuses to turn a story into a serial', async () => {
		const {
			app,
			repair,
			storyNote
		} = await create();
		await app.fileManager.processFrontMatter(storyNote, (data: Record<string, unknown>) => {
			data.category = ['serial'];
		});

		await expect(repair()).rejects.toThrow('serial');
	});
});

describe('planStage', () => {
	it('places a new stage before final', async () => {
		const { add, stages } = await create();

		await applyChanges(await add('2nd-edit'));

		expect(stages()).toEqual([
			'shitty-first-draft',
			'1st-edit',
			'2nd-edit',
			'final'
		]);
	});

	it('renames final and its scenes when a new final is named', async () => {
		const {
			add,
			app,
			stages
		} = await create();
		await app.vault.create('Tale/final/I.md', '---\nclass: scene\nstage: final\n---\n');

		await applyChanges(await add('final'));

		expect(stages()).toEqual([
			'shitty-first-draft',
			'1st-edit',
			'2nd-edit',
			'final'
		]);
		expect(readFrontmatter(app, fileOf(app, 'Tale/2nd-edit/I')).stage).toBe('2nd-edit');
		expect(await app.vault.read(fileOf(app, 'Tale/final/final'))).toContain('2nd-edit');
	});

	it('stops at the fifth edit', async () => {
		const { add } = await create('novel');
		await applyChanges(await add('4th-edit'));
		await applyChanges(await add('5th-edit'));

		await expect(add('final')).rejects.toThrow('burn it');
	});

	it('refuses a sixth edit named directly', async () => {
		const { add } = await create();

		await expect(add('6th-edit')).rejects.toThrow('burn it');
	});

	it('changes nothing when repairing a sound stage', async () => {
		const { add } = await create();

		expect(await add('1st-edit')).toEqual([]);
	});
});

describe('createSceneTemplates', () => {
	it('writes to the template folder and repoints the manuscripts', async () => {
		const { app, storyNote } = await create();
		const request = {
			app,
			engine: 'templater' as const,
			schema: undefined,
			storyNote
		};
		await createSceneTemplates(request);
		await app.vault.createFolder('Templates');

		await createSceneTemplates({ ...request, templateFolder: 'Templates' });

		const manuscript = readFrontmatter(app, fileOf(app, 'Tale/final/final'));
		expect(fileOf(app, 'Templates/TL-scene-editorial')).toBeDefined();
		expect(manuscript.longform).toMatchObject({
			sceneTemplate: 'Templates/TL-scene-editorial.md'
		});
	});

	it('refuses Core templates without a folder', async () => {
		const { app, storyNote } = await create();

		const created = createSceneTemplates({
			app,
			engine: 'core',
			schema: undefined,
			storyNote
		});

		await expect(created).rejects.toThrow('needs a scene template folder');
	});

	it('writes three templates for a serial, once', async () => {
		const { app, storyNote } = await create('serial');
		const request = {
			app,
			engine: 'templater' as const,
			schema: undefined,
			storyNote
		};
		await createSceneTemplates(request);
		const first = await app.vault.read(fileOf(app, 'Tale/TL-scene-serial'));

		await createSceneTemplates(request);

		expect(await app.vault.read(fileOf(app, 'Tale/TL-scene-serial'))).toBe(first);
		expect(fileOf(app, 'Tale/TL-scene-reassembly')).toBeDefined();
		expect(fileOf(app, 'Tale/TL-scene-editorial')).toBeDefined();
	});
});