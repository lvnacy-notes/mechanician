/** @file The abstract modal of every Entity leaf. */
import type { App } from 'obsidian';
import type {
	BaseClassStatic,
	EntityModalInstance,
	EntityModalOptions,
	EntityModalResult,
	KeysOfType,
	SchemaBlock
} from '@lvnacy/mechanician-pact';
import { BaseModal, baseModalResult } from './BaseModal';
import { layoutNamesOf } from '../../../engine';

/** The result keys an Entity modal stores lists under. */
type ListKey = 'affiliations' | 'aliases' | 'founder' | 'partOf' | 'related' | 'source' | 'tags';

/** Modal that renders the fields of an Entity in frontmatter order. */
export abstract class EntityModal<TResult extends EntityModalResult = EntityModalResult>
	extends BaseModal<TResult>
	implements EntityModalInstance<TResult> {
	private readonly schema: SchemaBlock | undefined;

	/**
	 * Stores the submit callback, the default result, and the schema block.
	 * @param app The Obsidian app.
	 * @param options The submit callback, the default result, and the schema
	 * block.
	 */
	constructor(app: App, options: EntityModalOptions<TResult> & { result: TResult }) {
		super(app, { onSubmit: options.onSubmit, result: options.result });
		this.schema = options.schema;
	}

	/** The leaf class whose vocabulary and layout the form reads. */
	abstract get objectClass(): BaseClassStatic;

	/**
	 * Renders the `related` picker.
	 * @param containerEl The element the field renders into.
	 */
	buildRelatedSetting(containerEl: HTMLElement): void {
		this.buildNoteListSetting(containerEl, {
			label: 'Related',
			resultKey: this.listKey('related')
		});
	}

	/**
	 * Renders the `source` picker.
	 * @param containerEl The element the field renders into.
	 */
	buildSourceSetting(containerEl: HTMLElement): void {
		this.buildNoteListSetting(containerEl, {
			label: 'Source',
			resultKey: this.listKey('source')
		});
	}

	/**
	 * Renders the fields of the leaf class.
	 * @param containerEl The element the fields render into.
	 */
	abstract leafFieldsOverride(containerEl: HTMLElement): void;

	/** Renders the form. */
	override onOpen(): void {
		const { contentEl, objectClass } = this;
		const { classValue } = objectClass;
		contentEl.createEl('h2', { text: `New ${ classValue.replace('-', ' ') }` });

		this.buildTextSetting(contentEl, {
			label: 'Filename',
			resultKey: 'filename' as KeysOfType<TResult, string>
		});
		this.buildCategorySetting(contentEl, { additions: this.schema?.category, objectClass });
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'affiliations',
			label: 'Affiliations',
			resultKey: this.listKey('affiliations')
		});
		this.buildListSetting(contentEl, { label: 'Aliases', resultKey: this.listKey('aliases') });
		this.leafFieldsOverride(contentEl);
		this.buildSourceSetting(contentEl);
		this.buildRelatedSetting(contentEl);
		this.buildContextSetting(contentEl);
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'tags',
			label: 'Tags',
			resultKey: this.listKey('tags')
		});
		this.buildSchemaFields(contentEl, {
			base: layoutNamesOf(objectClass, classValue),
			schema: this.schema
		});
		this.buildSubmitButton(contentEl);
	}

	/**
	 * Returns a result key typed as a list key of this modal's result.
	 * @param key The key.
	 * @returns The key.
	 */
	protected listKey(key: ListKey): KeysOfType<TResult, string[]> {
		return key as KeysOfType<TResult, string[]>;
	}
}

/**
 * Returns the default result of the fields every Entity modal collects.
 * @returns The result.
 */
export function entityModalResult(): EntityModalResult {
	return {
		...baseModalResult(),
		aliases: [],
		related: [],
		source: []
	};
}