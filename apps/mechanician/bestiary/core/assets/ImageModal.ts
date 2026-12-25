/** @file The modal that collects the fields of a new Image note. */
import type { App } from 'obsidian';
import type { ImageModalResult } from '@lvnacy/mechanician-pact';
import {
	BaseModal,
	baseModalResult
} from './BaseModal';
import { Image } from './Image';

/** Modal that collects the fields of a new Image note. */
export class ImageModal extends BaseModal<ImageModalResult> {
	/**
	 * Stores the submit callback with the default Image result.
	 * @param app The Obsidian app.
	 * @param onSubmit Called with the result on submit.
	 */
	constructor(app: App, onSubmit: (result: ImageModalResult) => void | Promise<void>) {
		super(app, {
			onSubmit,
			result: imageModalResult()
		});
	}

	/** Renders the Image fields, the shared fields, and the submit button. */
	override onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'New image' });

		this.buildTextSetting(contentEl, {
			label: 'Filename',
			resultKey: 'filename'
		});
		this.buildCategorySetting(contentEl, { objectClass: Image });
		this.buildFileSuggestSetting(contentEl, {
			label: 'Vault path to image',
			resultKey: 'imageVaultPath'
		});
		this.buildTextSetting(contentEl, {
			label: 'Source',
			resultKey: 'source'
		});
		this.buildTextSetting(contentEl, {
			label: 'Attribution',
			resultKey: 'attribution'
		});
		this.buildTextSetting(contentEl, {
			label: 'License',
			resultKey: 'license'
		});
		this.buildTextSetting(contentEl, {
			label: 'Alt text',
			resultKey: 'altText'
		});
		this.buildTextSetting(contentEl, {
			label: 'Caption',
			resultKey: 'caption'
		});

		super.onOpen();
		this.buildSubmitButton(contentEl);
	}
}

/**
 * Returns the default result of the Image modal.
 * @returns The result.
 */
export function imageModalResult(): ImageModalResult {
	return {
		...baseModalResult(),
		altText: '',
		attribution: '',
		caption: '',
		imageVaultPath: '',
		license: '',
		source: ''
	};
}