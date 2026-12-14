/** @file The Create Image command. */

import type { App } from 'obsidian';
import type { MechanicianApiV1 } from '@lvnacy/mechanician-pact';
import { getApi } from '../get-api';
import {
	getImage,
	imageOptionsFrom,
} from '../Image';
import { buildImageModal } from '../ImageModal';

const COMMAND_ID = 'core-create-image';

/**
 * Builds the Create Image command definition.
 * @param app The Obsidian app.
 * @returns The command definition.
 */
export function buildInvokeCommand(app: App): { name: string; id: string; callback: () => void } {
	return {
		name: 'Create Image',
		id: COMMAND_ID,
		/** Opens the Image modal and creates the note on submit. */
		callback(): void {
			let api: MechanicianApiV1;
			try {
				api = getApi(app);
			} catch (error) {
				console.error(COMMAND_ID, error);
				return;
			}

			try {
				const Image = getImage(api);
				if (!api.registry.has(Image.classValue)) {
					api.registry.register(Image);
				}

				const ImageModal = buildImageModal(api, Image);
				new ImageModal(app, async (result) => {
					try {
						const options = imageOptionsFrom(result, await Image.resolveFolder(app));
						if (!options.imageVaultPath && !options.source) {
							throw new Error('Image requires either a vault path or a source to be meaningful.');
						}

						const file = await new Image(app, options).create();
						await app.workspace.getLeaf(false).openFile(file);
					} catch (error) {
						api.core.reportError(COMMAND_ID, error);
					}
				}).open();
			} catch (error) {
				api.core.reportError(COMMAND_ID, error);
			}
		},
	};
}