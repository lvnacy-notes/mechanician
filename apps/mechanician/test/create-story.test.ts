/** @file Tests what the Create story command checks before its modal. */
import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { buildApp, fileOf } from './fakes';
import { buildInvokeCommand } from '../bestiary/creative/command-create-story';
import { StoryModal } from '../bestiary/creative/assets/StoryModal';
import { normalizeSettings } from '../settings/normalizeSettings';

/** Runs the command with a note of a folder active. */
async function run(folder: string) {
	const app = buildApp({ [`${ folder }/README`]: {} });
	const open = vi.spyOn(StoryModal.prototype, 'open').mockImplementation(() => undefined);
	open.mockClear();
	vi.spyOn(app.workspace, 'getActiveFile').mockReturnValue(fileOf(app, `${ folder }/README`));

	buildInvokeCommand(app, normalizeSettings({})).checkCallback?.(false);
	await new Promise((resolve) => setTimeout(resolve, 0));

	return open;
}

describe('creative-create-story', () => {
	it('opens the modal for a usable folder name', async () => {
		expect(await run('Tale')).toHaveBeenCalledOnce();
	});

	it('refuses a title of digits before the modal', async () => {
		expect(await run('1984')).not.toHaveBeenCalled();
	});
});