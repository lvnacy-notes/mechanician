/** @file The modal that collects the fields of an added manuscript. */
import type { App } from 'obsidian';
import type { ManuscriptModalResult, SchemaBlock } from '@lvnacy/mechanician-pact';
import { Manuscript } from './Manuscript';
import { BaseModal, baseModalResult } from '../../core/assets/BaseModal';
import { layoutNamesOf } from '../../../engine';

/** Modal that collects the name of a stage. */
export class ManuscriptModal extends BaseModal<ManuscriptModalResult> {
	private readonly schema: SchemaBlock | undefined;

	/**
	 * Stores the submit callback and the schema block.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: {
		onSubmit: (result: ManuscriptModalResult) => void | Promise<void>;
		schema?: SchemaBlock;
	}) {
		super(app, { onSubmit: options.onSubmit, result: { ...baseModalResult(), stage: '' } });
		this.schema = options.schema;
	}

	/** Renders the new-manuscript form. */
	override onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'New manuscript' });

		this.buildTextSetting(contentEl, { label: 'Stage name', resultKey: 'stage' });
		this.buildSchemaFields(contentEl, {
			base: layoutNamesOf(Manuscript, 'Manuscript'),
			schema: this.schema
		});
		this.buildSubmitButton(contentEl);
	}
}
