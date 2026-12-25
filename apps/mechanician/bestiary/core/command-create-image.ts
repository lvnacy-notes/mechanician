/** @file The Create image command. */
import type {
	App,
	Command
} from 'obsidian';
import type { ImageModalResult } from '@lvnacy/mechanician-pact';
import { Image } from './assets/Image';
import { ImageModal } from './assets/ImageModal';
import {
	markNoteCreated,
	reportError
} from '../../engine';

const COMMAND_ID = 'core-create-image';

/**
 * Builds the Create image command.
 * @param app The Obsidian app.
 * @returns The command.
 */
export function buildInvokeCommand(app: App): Command {
	return {
		id: COMMAND_ID,
		name: 'Create image',
		callback: () => {
			try {
				new ImageModal(app, (result) => createImage(app, result)).open();
			} catch (error) {
				reportError(COMMAND_ID, error);
			}
		}
	};
}

/**
 * Creates and opens an Image note. Throws on failure, and when the result has
 * neither an image path nor a source.
 * @param app The Obsidian app.
 * @param result The modal result.
 */
async function createImage(app: App, result: ImageModalResult): Promise<void> {
	if (!result.imageVaultPath && !result.source) {
		throw new Error('Image requires either a vault path or a source to be meaningful.');
	}

	const folder = await Image.resolveFolder(app);
	const file = await new Image(app, { ...result, folder }).create();

	try {
		await app.workspace.getLeaf(false).openFile(file);
	} catch (error) {
		throw markNoteCreated(error);
	}
}