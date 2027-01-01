/** @file The modal that collects the fields of a new story. */
import type { App } from 'obsidian';
import type { SchemaBlock, StoryModalResult } from '@lvnacy/mechanician-pact';
import { Story } from './Story';
import { BaseModal, baseModalResult } from '../../core/assets/BaseModal';
import { layoutNamesOf } from '../../../engine';
import { EDITORIAL_STATUS_VALUES } from '../../../types';

/** The length/form values of a story. */
const STORY_CATEGORY_OPTIONS = [
	'short-story',
	'novelette',
	'novella',
	'novel',
	'serial'
];

/** The selectable story statuses. */
const STORY_STATUS_OPTIONS = [
	'backlog',
	'active',
	'paused',
	'complete',
	'abandoned',
	'archived'
];

/** Modal that collects the fields of a new story. */
export class StoryModal extends BaseModal<StoryModalResult> {
	private readonly namesNote: boolean;
	private readonly schema: SchemaBlock | undefined;

	/**
	 * Stores the submit callback and the schema block, and fills the note name
	 * and story title with the default name.
	 * @param app The Obsidian app.
	 * @param options The submit callback, the schema block, and the default
	 * name of a new story note. Without a default name, the form asks for
	 * neither the note name nor the title.
	 */
	constructor(app: App, options: {
		onSubmit: (result: StoryModalResult) => void | Promise<void>;
		schema?: SchemaBlock;
		defaultName?: string;
	}) {
		super(app, { onSubmit: options.onSubmit, result: storyModalResult() });
		this.schema = options.schema;
		this.namesNote = options.defaultName !== undefined;
		this.result.filename = options.defaultName ?? '';
		this.result.title = options.defaultName ?? '';
	}

	/** Renders the new-story form. */
	override onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'New story' });

		if (this.namesNote) {
			this.buildPrefilledSetting(contentEl, { label: 'Note name', resultKey: 'filename' });
			this.buildPrefilledSetting(contentEl, { label: 'Story title', resultKey: 'title' });
		}
		this.buildTextSetting(contentEl, { label: 'Title abbreviation', resultKey: 'titleAbbv' });
		this.buildDropdownArraySetting(contentEl, {
			label: 'Category (length/form)',
			options: STORY_CATEGORY_OPTIONS,
			resultKey: 'category'
		});
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'affiliations',
			label: 'Affiliations',
			resultKey: 'affiliations'
		});
		this.buildTextSuggestSetting(contentEl, {
			frontmatterKey: 'cycle',
			label: 'Cycle',
			resultKey: 'cycle'
		});
		this.buildTextSetting(contentEl, { label: 'Git repo URL', resultKey: 'gitRepoUrl' });
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'vault-membership',
			label: 'Vault membership',
			resultKey: 'vaultMembership'
		});
		this.buildDropdownSetting(contentEl, {
			label: 'Story status',
			options: STORY_STATUS_OPTIONS,
			resultKey: 'storyStatus'
		});
		this.buildDropdownSetting(contentEl, {
			label: 'Editorial status',
			options: EDITORIAL_STATUS_VALUES,
			resultKey: 'editorialStatus'
		});
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'tags',
			label: 'Tags',
			resultKey: 'tags'
		});
		this.buildSchemaFields(contentEl, {
			base: layoutNamesOf(Story, 'Story'),
			schema: this.schema
		});
		this.buildSubmitButton(contentEl);
	}

}

/**
 * Returns the default result of the story modal.
 * @returns The result.
 */
function storyModalResult(): StoryModalResult {
	return {
		...baseModalResult(),
		appleBooks: '',
		barnesNoble: '',
		bookBlurb: '',
		cover: '',
		coverAltText: '',
		cycle: '',
		editorialStatus: '',
		envoyProject: '',
		epub: '',
		gitRepoUrl: '',
		manuscriptLinks: {},
		pdf: '',
		published: false,
		stage: '',
		stages: [],
		storyStatus: '',
		title: '',
		titleAbbv: '',
		vaultMembership: []
	};
}