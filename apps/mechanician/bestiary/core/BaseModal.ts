/**
 * @file The base modal that collects an object's creation inputs into a result
 * object.
 */
import {
	Modal,
	Notice,
	Setting,
	type App
} from 'obsidian';
import type {
	BaseModalInstance,
	BaseModalResult,
	NoteSuggestOptions,
} from '@lvnacy/mechanician-pact';
import {
	FileSuggest,
	FolderSuggest,
	NoteSuggest,
	ValueSuggest,
} from './controls';
import {
	reportError,
	wasNoteCreated
} from '../../engine';

/**
 * Base modal for collecting an object's creation inputs into a result object.
 */
export class BaseModal extends Modal implements BaseModalInstance {
	readonly onSubmit: (result: BaseModalResult) => void | Promise<void>;
	readonly result: BaseModalResult;

	/**
	 * Stores the submit callback and initializes the result object.
	 * @param app The Obsidian app.
	 * @param onSubmit Called with the result object on submit.
	 */
	constructor(
		app: App,
		onSubmit: (result: BaseModalResult) => void | Promise<void>
	) {
		super(app);
		this.onSubmit = onSubmit;
		this.result = {
			affiliations: [],
			context: [],
			tags: [],
		};
	}

	/**
	 * Renders the Category field from the class's category vocabulary, falling
	 * back to a comma-separated list with value suggestions when it declares
	 * none.
	 * @param containerEl The element the field renders into.
	 * @param objectClass A class exposing a static `categoryOptions()`.
	 */
	buildCategorySetting(
		containerEl: HTMLElement,
		objectClass: { categoryOptions(): string[] | null }
	): void {
		const options = objectClass.categoryOptions();
		if (options && options.length > 0) {
			this.buildMultiSelectSetting(
				containerEl,
				'Category',
				'category',
				options
			);
		} else {
			this.buildListSuggestSetting(
				containerEl,
				'Category',
				'category',
				'category'
			);
		}
	}

	/**
	 * Renders the Context field as a vault-wide note-list picker. Override to
	 * scope the results.
	 * @param containerEl The element the field renders into.
	 */
	buildContextSetting(containerEl: HTMLElement): void {
		this.buildNoteListSetting(
			containerEl,
			'Context',
			'context'
		);
	}

	/**
	 * Renders a pick-one dropdown that stores the selection as a string array.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param options The selectable values.
	 */
	buildDropdownArraySetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: string[]
	): void {
		const current = this.result[resultKey];
		const first: unknown = Array.isArray(current) ? current[0] : undefined;
		this.result[resultKey] = Array.isArray(current) ? current : [];

		new Setting(containerEl)
			.setName(label)
			.addDropdown((dropdown) => {
				dropdown.addOption(
					'',
					'—'
				);
				for (const option of options) {
					dropdown.addOption(
						option,
						option
					);
				}
				dropdown.setValue(typeof first === 'string' ? first : '');
				dropdown.onChange((value) => {
					this.result[resultKey] = value ? [value] : [];
				});
			});
	}

	/**
	 * Renders a pick-one dropdown that stores the selected string.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param options The selectable values.
	 * @param onChange Called with the selected value after it is stored.
	 */
	buildDropdownSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: string[],
		onChange?: (value: string) => void
	): void {
		new Setting(containerEl)
			.setName(label)
			.addDropdown((dropdown) => {
				dropdown.addOption(
					'',
					'—'
				);
				for (const option of options) {
					dropdown.addOption(
						option,
						option
					);
				}
				const current = this.result[resultKey];
				dropdown.setValue(typeof current === 'string' ? current : '');
				dropdown.onChange((value) => {
					this.result[resultKey] = value;
					onChange?.(value);
				});
			});
	}

	/**
	 * Renders a text input with file suggestions that stores the file path.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param placeholder The input placeholder.
	 */
	buildFileSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder = ''
	): void {
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.onChange((value) => {
						this.result[resultKey] = value;
					});

				const suggest = new FileSuggest(
					this.app,
					text.inputEl
				);
				suggest.onSelectCb = (file) => {
					this.result[resultKey] = file.path;
					text.setValue(file.path);
				};
			});
	}

	/**
	 * Renders a text input with folder suggestions that stores the folder path.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param placeholder The input placeholder.
	 */
	buildFolderSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder = ''
	): void {
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.onChange((value) => {
						this.result[resultKey] = value;
					});

				const suggest = new FolderSuggest(
					this.app,
					text.inputEl
				);
				suggest.onSelectCb = (path) => {
					this.result[resultKey] = path;
				};
			});
	}

	/**
	 * Renders a comma-separated input that stores trimmed, non-empty entries.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param placeholder The input placeholder.
	 * @param defaultValue The comma-separated initial value.
	 * @param vocabulary The valid entries.
	 * Others are still stored, with a Notice.
	 */
	buildListSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder = '',
		defaultValue = '',
		vocabulary: string[] | null = null
	): void {
		if (defaultValue) {
			this.result[resultKey] = parseList(defaultValue);
		}

		new Setting(containerEl)
			.setName(label)
			.setDesc('Comma-separated.')
			.addText((text) => text
				.setPlaceholder(placeholder)
				.setValue(defaultValue)
				.onChange((value) => {
					const values = parseList(value);
					this.result[resultKey] = values;
					if (vocabulary) {
						const invalid = values.filter((entry) => !vocabulary.includes(entry));
						if (invalid.length > 0) {
							new Notice(`${ label }: not in the controlled vocabulary -- ${ invalid.join(', ') }`);
						}
					}
				}));
	}

	/**
	 * Renders a comma-separated input with value
	 * suggestions drawn from a frontmatter key.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param frontmatterKey The frontmatter key suggestions are drawn from.
	 * @param placeholder The input placeholder.
	 * @param defaultValue The comma-separated initial value.
	 */
	buildListSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		frontmatterKey: string,
		placeholder = '',
		defaultValue = ''
	): void {
		if (defaultValue) {
			this.result[resultKey] = parseList(defaultValue);
		}

		new Setting(containerEl)
			.setName(label)
			.setDesc('Comma-separated.')
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.setValue(defaultValue)
					.onChange((value) => {
						this.result[resultKey] = parseList(value);
					});

				const suggest = new ValueSuggest(
					this.app,
					text.inputEl,
					frontmatterKey,
					{ mode: 'list' }
				);
				suggest.onSelectCb = (fullValue) => {
					this.result[resultKey] = parseList(fullValue);
				};
			});
	}

	/**
	 * Renders one toggle per option and stores
	 * the selected options as an array.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param options The toggleable values.
	 */
	buildMultiSelectSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: string[]
	): void {
		if (!Array.isArray(this.result[resultKey])) {
			this.result[resultKey] = [];
		}

		new Setting(containerEl).setName(label).setHeading();
		for (const option of options) {
			new Setting(containerEl)
				.setName(option)
				.addToggle((toggle) => toggle.setValue(false).onChange((value) => {
					const current = this.result[resultKey];
					const selected = new Set(Array.isArray(current) ? current : []);

					if (value) {
						selected.add(option);
					} else {
						selected.delete(option);
					}

					this.result[resultKey] = Array.from(selected);
				}));
		}
	}

	/**
	 * Renders a note picker that stores one `[[basename]]` wikilink.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param options The folder restriction, class filter, and placeholder.
	 */
	buildNoteLinkSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: NoteSuggestOptions = {}
	): void {
		const { placeholder = '' } = options;
		const current = this.result[resultKey];

		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.setValue(typeof current === 'string' ? current : '')
					.onChange((value) => {
						this.result[resultKey] = value;
					});

				const suggest = new NoteSuggest(
					this.app,
					text.inputEl,
					options
				);
				suggest.onSelectCb = (file) => {
					const wikilink = `[[${ file.basename }]]`;
					this.result[resultKey] = wikilink;
					text.setValue(wikilink);
				};
			});
	}

	/**
	 * Renders a repeatable note picker that stores
	 * an array of `[[basename]]` wikilinks.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param options The folder restriction, class filter, and placeholder.
	 */
	buildNoteListSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: NoteSuggestOptions = {}
	): void {
		const { placeholder = '' } = options;
		const entries = this.listAt(resultKey);

		new Setting(containerEl).setName(label).setHeading();
		const listEl = containerEl.createDiv();

		const renderRows = (): void => {
			listEl.empty();
			entries.forEach((_entry, index) => {
				const row = listEl.createDiv();
				new Setting(row)
					.setName(`${ label } ${ index + 1 }`)
					.addText((text) => {
						text
							.setPlaceholder(placeholder)
							.setValue(entries[index] ?? '')
							.onChange((value) => {
								entries[index] = value;
							});

						const suggest = new NoteSuggest(
							this.app,
							text.inputEl,
							options
						);
						suggest.onSelectCb = (file) => {
							const wikilink = `[[${ file.basename }]]`;
							entries[index] = wikilink;
							text.setValue(wikilink);
						};
					})
					.addExtraButton((button) => button
						.setIcon('trash')
						.setTooltip(`Remove ${ label.toLowerCase() }`)
						.onClick(() => {
							entries.splice(
								index,
								1
							);
							renderRows();
						}));
			});
		};

		new Setting(containerEl).addButton((button) => button
			.setButtonText(`Add ${ label.toLowerCase() }`)
			.onClick(() => {
				entries.push('');
				renderRows();
			}));

		renderRows();
	}

	/**
	 * Renders a note picker that stores the bare file basename.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param options The folder restriction, class filter, and placeholder.
	 */
	buildNoteSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: NoteSuggestOptions = {}
	): void {
		const { placeholder = '' } = options;

		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text.setPlaceholder(placeholder).onChange((value) => {
					this.result[resultKey] = value;
				});

				const suggest = new NoteSuggest(
					this.app,
					text.inputEl,
					options
				);
				suggest.onSelectCb = (file) => {
					this.result[resultKey] = file.basename;
				};
			});
	}

	/**
	 * Renders the Create button. Clicking it awaits `onSubmit` with the result
	 * and closes the modal when that succeeds. A failure is reported once; the
	 * modal stays open unless the note was already written.
	 * @param containerEl The element the button renders into.
	 */
	buildSubmitButton(containerEl: HTMLElement): void {
		new Setting(containerEl).addButton((button) => button
			.setButtonText('Create')
			.setCta()
			.onClick(async () => {
				button.setDisabled(true);
				try {
					await this.onSubmit(this.result);
					this.close();
				} catch (error) {
					reportError(
						'create',
						error
					);

					if (wasNoteCreated(error)) {
						this.close();
					}
					else {
						button.setDisabled(false);
					}
				}
			}));
	}

	/**
	 * Renders a plain text input that stores the entered string.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param placeholder The input placeholder.
	 */
	buildTextSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder = ''
	): void {
		new Setting(containerEl)
			.setName(label)
			.addText((text) => text.setPlaceholder(placeholder).onChange((value) => {
				this.result[resultKey] = value;
			}));
	}

	/**
	 * Renders a text input with value suggestions drawn from a frontmatter key.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param frontmatterKey The frontmatter key suggestions are drawn from.
	 * @param placeholder The input placeholder.
	 */
	buildTextSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		frontmatterKey: string,
		placeholder = ''
	): void {
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text.setPlaceholder(placeholder).onChange((value) => {
					this.result[resultKey] = value;
				});

				const suggest = new ValueSuggest(
					this.app,
					text.inputEl,
					frontmatterKey,
					{ mode: 'single' }
				);
				suggest.onSelectCb = (value) => {
					this.result[resultKey] = value;
				};
			});
	}

	/**
	 * Renders a single toggle that stores a boolean.
	 * @param containerEl The element the field renders into.
	 * @param label The field label.
	 * @param resultKey The key in `this.result`.
	 * @param defaultValue The initial value.
	 */
	buildToggleSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		defaultValue = false
	): void {
		this.result[resultKey] = defaultValue;

		new Setting(containerEl)
			.setName(label)
			.addToggle((toggle) => toggle.setValue(defaultValue).onChange((value) => {
				this.result[resultKey] = value;
			}));
	}

	/**
	 * Returns the list stored under a result key, creating an empty one when
	 * there is none. Changes to the returned list change the result.
	 * @param resultKey The key in `this.result`.
	 * @returns The stored list.
	 */
	private listAt(resultKey: string): string[] {
		const current: unknown = this.result[resultKey];
		
		if (Array.isArray(current)) {
			return current as string[];
		}

		const created: string[] = [];
		this.result[resultKey] = created;
		return created;
	}

	/** Empties the modal content. */
	override onClose(): void {
		this.contentEl.empty();
	}

	/** Renders the shared Affiliations, Context, and Tags fields. */
	override onOpen(): void {
		const { contentEl } = this;
		this.buildListSuggestSetting(
			contentEl,
			'Affiliations',
			'affiliations',
			'affiliations'
		);
		this.buildContextSetting(contentEl);
		this.buildListSuggestSetting(
			contentEl,
			'Tags',
			'tags',
			'tags'
		);
	}
}

/**
 * Splits a comma-separated string into trimmed, non-empty entries.
 * @param value The comma-separated string.
 * @returns The entries.
 */
function parseList(value: string): string[] {
	return value
		.split(',')
		.map((entry) => entry.trim())
		.filter((entry) => entry.length > 0);
}