/** @file Tests Creative note layouts, the position rule, and gating. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { buildApp, fileOf } from './fakes';
import { Manuscript } from '../bestiary/creative/assets/Manuscript';
import { Scene } from '../bestiary/creative/assets/Scene';
import { Story } from '../bestiary/creative/assets/Story';
import {
	composeFields,
	mergeOrder,
	resolveContainer
} from '../engine';

describe('Creative notes', () => {
	it('writes the status key that matches the stage', () => {
		const scene = new Scene(buildApp(), { filename: 'I', stage: 'serial-draft' });

		const keys = Object.keys(composeFields(scene, Scene));

		expect(keys).toContain('serial-status');
		expect(keys).not.toContain('editorial-status');
	});

	it('writes one manuscript link per stage of the story', () => {
		const story = new Story(buildApp(), { category: ['short-story'], filename: 'The Well' });

		const keys = Object.keys(composeFields(story, Story));

		expect(keys.slice(15, 18)).toEqual([
			'shitty-first-draft',
			'1st-edit',
			'final'
		]);
	});

	it('orders schema fields around the base fields', () => {
		const manuscript = new Manuscript(buildApp(), {
			filename: 'final',
			schema: { fields: ['class', { mood: { control: 'text', label: 'Mood' } }] },
			schemaFields: { mood: 'grim' }
		});

		const fields = composeFields(manuscript, Manuscript);

		expect(fields.mood).toBe('grim');
		expect(Object.keys(fields).pop()).toBe('mood');
	});

	it('keeps an omitted base field at its base position', () => {
		const order = mergeOrder({
			base: [
				'a',
				'b',
				'c',
				'd'
			],
			preferred: [
				'a',
				'x',
				'c'
			]
		});

		expect(order).toEqual([
			'a',
			'b',
			'x',
			'c',
			'd'
		]);
	});

	it('finds the story enclosing a folder', () => {
		const app = buildApp({
			'Tale/Tale': { class: 'story', container: true },
			'Tale/final/I': { class: 'scene' }
		});

		const result = resolveContainer(app, fileOf(app, 'Tale/final/I').parent);

		expect(result).toMatchObject({ type: 'story' });
	});

	it('ignores a story card without the container property', () => {
		const app = buildApp({
			'Catalog/One': { class: 'story' },
			'Catalog/Two': { class: 'story', container: false }
		});

		const result = resolveContainer(app, fileOf(app, 'Catalog/One').parent);

		expect(result).toBeNull();
	});
});