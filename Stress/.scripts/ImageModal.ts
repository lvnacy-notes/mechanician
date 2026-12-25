/** @file Modal that collects the fields for a new Image note. */
import type { App } from 'obsidian';
import type {
	BaseModalResult,
	MechanicianApiV1,
} from '@lvnacy/mechanician-pact';
import type { ImageClass } from './Image';

/**
 * Builds the Image modal by extending the `BaseModal` the plugin serves.
 * @param api The Mechanician API.
 * @param Image The Image class whose category vocabulary the modal offers.
 * @returns The Image modal class.
 */
export function buildImageModal(api: MechanicianApiV1, Image: ImageClass) {
	return class ImageModal extends api.core.BaseModal {
		/**
		 * Stores `onSubmit` and adds the Image fields to the result object.
		 * @param app The Obsidian app.
		 * @param onSubmit Called with the result object on submit.
		 */
		constructor(app: App, onSubmit: (result: BaseModalResult) => void | Promise<void>) {
			super(app, onSubmit);
			Object.assign(this.result, {
				filename: '',
				category: [],
				imageVaultPath: '',
				source: '',
				attribution: '',
				license: '',
				altText: '',
				caption: '',
			});
		}

		/** Renders the Image fields, then the shared fields and the submit button. */
		override onOpen(): void {
			const { contentEl } = this;
			contentEl.createEl('h2', { text: 'New Image' });

			this.buildTextSetting(
				contentEl,
				{
					label: 'Filename',
					resultKey: 'filename'
				}
			);
			this.buildCategorySetting(
				contentEl,
				{
					objectClass: Image,
				}
			);
			this.buildFileSuggestSetting(
				contentEl,
				{
					label: 'Vault path to image',
					resultKey: 'imageVaultPath'
				}
			);
			this.buildTextSetting(
				contentEl,
				{
					label: 'Source',
					resultKey: 'source'
				}
			);
			this.buildTextSetting(
				contentEl,
				{
					label: 'Attribution',
					resultKey: 'attribution'
				}
			);
			this.buildTextSetting(
				contentEl,
				{
					label: 'License',
					resultKey: 'license'
				}
			);
			this.buildTextSetting(
				contentEl,
				{
					label: 'Alt text',
					resultKey: 'altText'
				}
			);
			this.buildTextSetting(
				contentEl,
				{
					label: 'Caption',
					resultKey: 'caption'
				}
			);

			super.onOpen();

			this.buildSubmitButton(contentEl);
		}
	};
}