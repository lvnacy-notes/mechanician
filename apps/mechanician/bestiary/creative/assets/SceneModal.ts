/** @file The modal that collects the fields of a new scene. */
import type { App } from 'obsidian';
import type {
	SceneDefaults,
	SceneModalResult,
	SchemaBlock
} from '@lvnacy/mechanician-pact';
import { Scene } from './Scene';
import { BaseModal, baseModalResult } from '../../core/assets/BaseModal';
import { layoutNamesOf } from '../../../engine';
import {
	EDITORIAL_STATUS_VALUES,
	SERIAL_STAGE,
	SERIAL_STATUS_VALUES
} from '../../../types';

/** The selectable stages. */
const STAGE_OPTIONS = [
	'shitty-first-draft',
	'serial-draft',
	'reassembly',
	'1st-edit',
	'2nd-edit',
	'3rd-edit',
	'final'
];

/** Modal that collects the fields of a new scene. */
export class SceneModal extends BaseModal<SceneModalResult> {
	private readonly schema: SchemaBlock | undefined;
	private readonly stages: string[];

	/**
	 * Stores the submit callback and the schema block.
	 * @param app The Obsidian app.
	 * @param options The submit callback, the schema block, the stages of the
	 * enclosing story, and the starting values.
	 */
	constructor(app: App, options: {
		onSubmit: (result: SceneModalResult) => void | Promise<void>;
		schema?: SchemaBlock;
		stages?: string[];
		defaults?: SceneDefaults;
	}) {
		super(app, {
			onSubmit: options.onSubmit,
			result: {
				...baseModalResult(),
				chapter: '',
				editorialStatus: options.defaults?.editorialStatus ?? '',
				stage: options.defaults?.stage ?? '',
				tags: [...options.defaults?.tags ?? []]
			}
		});
		this.schema = options.schema;
		const stages = options.stages?.length ? options.stages : STAGE_OPTIONS;
		const { stage } = this.result;
		this.stages = stage && !stages.includes(stage) ? [...stages, stage] : stages;
	}

	/** Renders the new-scene form. */
	override onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'New scene' });

		this.buildTextSetting(contentEl, { label: 'Filename', resultKey: 'filename' });
		const added = this.schema?.category ?? [];
		this.buildCategorySetting(contentEl, {
			objectClass: { categoryOptions: () => Scene.categoryOptions()?.concat(added) ?? null }
		});
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'affiliations',
			label: 'Affiliations',
			resultKey: 'affiliations'
		});

		const stageEl = contentEl.createDiv();
		const statusEl = contentEl.createDiv();
		this.buildDropdownSetting(stageEl, {
			label: 'Stage',
			onChange: (stage) => this.buildStatusSetting(statusEl, stage),
			options: this.stages,
			resultKey: 'stage'
		});
		this.buildStatusSetting(statusEl, this.result.stage);
		this.buildTextSetting(contentEl, { label: 'Chapter', resultKey: 'chapter' });
		this.buildContextSetting(contentEl);
		this.buildListSuggestSetting(contentEl, {
			defaultValue: this.result.tags.join(', '),
			frontmatterKey: 'tags',
			label: 'Tags',
			resultKey: 'tags'
		});
		this.buildSchemaFields(contentEl, {
			base: layoutNamesOf(Scene, 'Scene'),
			schema: this.schema
		});
		this.buildSubmitButton(contentEl);
	}

	/**
	 * Rebuilds the status control for a stage, clearing a status the stage does
	 * not allow.
	 * @param containerEl The container, emptied first.
	 * @param stage The selected stage, or `''`.
	 */
	private buildStatusSetting(containerEl: HTMLElement, stage: string): void {
		containerEl.empty();
		const isSerial = stage === SERIAL_STAGE;
		const options = isSerial ? SERIAL_STATUS_VALUES : EDITORIAL_STATUS_VALUES;
		if (!stage || !options.includes(this.result.editorialStatus)) {
			this.result.editorialStatus = '';
		}
		if (stage) {
			this.buildDropdownSetting(containerEl, {
				label: isSerial ? 'Serial status' : 'Editorial status',
				options,
				resultKey: 'editorialStatus'
			});
		}
	}
}