/** @file Tests the values a new scene takes from its manuscript. */
import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { buildInvokeCommand } from '../bestiary/creative/command-create-scene';
import { SceneModal } from '../bestiary/creative/assets/SceneModal';
import { normalizeSettings } from '../settings/normalizeSettings';
import { buildApp, fileOf } from './fakes';

/** Opens the scene modal with a note active and returns its starting result. */
async function open(active: string) {
	const app = buildApp({
		'Tale/Tale': { class: 'story' },
		'Tale/serial-draft/serial-draft': {
			class: 'manuscript',
			'serial-status': 'active',
			stage: 'serial-draft',
			tags: ['tale']
		},
		'Loose/Note': {}
	});
	const opened: SceneModal[] = [];
	vi.spyOn(SceneModal.prototype, 'open').mockImplementation(function (this: SceneModal) {
		this.onOpen();
		opened.push(this);
	});
	vi.spyOn(app.workspace, 'getActiveFile').mockReturnValue(fileOf(app, active));

	buildInvokeCommand(app, normalizeSettings({})).checkCallback?.(false);
	await new Promise((resolve) => setTimeout(resolve, 0));

	return opened[0]?.result;
}

describe('creative-create-scene', () => {
	it('starts with the stage, status, and tags of the manuscript', async () => {
		const result = await open('Tale/serial-draft/serial-draft');

		expect(result).toMatchObject({
			editorialStatus: 'active',
			stage: 'serial-draft',
			tags: ['tale']
		});
	});

	it('starts empty outside a manuscript', async () => {
		const result = await open('Loose/Note');

		expect(result).toMatchObject({
			editorialStatus: '',
			stage: '',
			tags: []
		});
	});
});
