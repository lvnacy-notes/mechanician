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
	BaseModalOptions,
	BaseModalResult,
	CategoryFieldOptions,
	ChoiceFieldOptions,
	DropdownFieldOptions,
	KeysOfType,
	ListFieldOptions,
	ListSuggestFieldOptions,
	NoteFieldOptions,
	SchemaFieldDefinition,
	SchemaFieldsOptions,
	TextFieldOptions,
	TextSuggestFieldOptions,
	ToggleFieldOptions
} from '@lvnacy/mechanician-pact';
import {
	FileSuggest,
	FolderSuggest,
	NoteSuggest,
	ValueSuggest
} from '../controls';
import { reportError, wasNoteCreated } from '../../../engine';

type keySet = 'affiliations' | 'category' | 'context' | 'tags';

/**
 * Base modal for collecting an object's creation inputs into a result object.
 */
export class BaseModal<TResult extends BaseModalResult = BaseModalResult>
	extends Modal
	implements BaseModalInstance<TResult> {
	readonly onSubmit: (result: TResult) => void | Promise<void>;
	readonly result: TResult;

	/**
	 * Stores the submit callback and the result object.
	 * @param app The Obsidian app.
	 * @param options The submit callback and the default result.
	 */
	constructor(app: App, options: BaseModalOptions<TResult>) {
		super(app);
		this.onSubmit = options.onSubmit;
		this.result = options.result;
	}

	/**
	 * Renders the Category field from the class's category vocabulary, falling
	 * back to a comma-separated list with value suggestions when it declares
	 * none.
	 * @param containerEl The element the field renders into.
	 * @param field The class that declares the vocabulary.
	 */
	buildCategorySetting(containerEl: HTMLElement, field: CategoryFieldOptions): void {
		const { objectClass } = field;
		const options = objectClass.categoryOptions();
		if (options && options.length > 0) {
			this.buildMultiSelectSetting(containerEl, {
				label: 'Category',
				options,
				resultKey: this.sharedKey('category')
			});
		} else {
			this.buildListSuggestSetting(containerEl, {
				frontmatterKey: 'category',
				label: 'Category',
				resultKey: this.sharedKey('category')
			});
		}
	}

	/**
	 * Renders the Context field as a vault-wide note-list picker. Override to
	 * scope the results.
	 * @param containerEl The element the field renders into.
	 */
	buildContextSetting(containerEl: HTMLElement): void {this.buildNoteListSetting(containerEl, {
		label: 'Context',
		resultKey: this.sharedKey('context')
	}); }

	/**
	 * Renders a pick-one dropdown that stores the selection as a string array.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, and selectable values.
	 */
	buildDropdownArraySetting(
		containerEl: HTMLElement,
		field: ChoiceFieldOptions<KeysOfType<TResult, string[]>>
	): void {
		const {
			label,
			options,
			resultKey
		} = field;
		const first = this.listAt(resultKey)[0];

		new Setting(containerEl)
			.setName(label)
			.addDropdown((dropdown) => {
				dropdown.addOption('', '—');
				for (const option of options) {
					dropdown.addOption(option, option);
				}
				dropdown.setValue(first ?? '');
				dropdown.onChange((value) => {
					this.result[resultKey] =
						(value ? [value] : []) as TResult[KeysOfType<TResult, string[]>];
				});
			});
	}

	/**
	 * Renders a pick-one dropdown that stores the selected string.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, selectable values, and change
	 * callback.
	 */
	buildDropdownSetting(
		containerEl: HTMLElement,
		field: DropdownFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			onChange,
			options,
			resultKey
		} = field;
		new Setting(containerEl)
			.setName(label)
			.addDropdown((dropdown) => {
				dropdown.addOption('', '—');
				for (const option of options) {
					dropdown.addOption(option, option);
				}
				const current: unknown = this.result[resultKey];
				dropdown.setValue(typeof current === 'string' ? current : '');
				dropdown.onChange((value) => {
					this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
					onChange?.(value);
				});
			});
	}

	/**
	 * Renders a text input with file suggestions that stores the file path.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, and placeholder.
	 */
	buildFileSuggestSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
		const store = (value: string): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
		};
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.onChange((value) => {
						store(value);
					});

				const suggest = new FileSuggest(this.app, text.inputEl);
				suggest.onSelectCb = (file) => {
					store(file.path);
					text.setValue(file.path);
				};
			});
	}

	/**
	 * Renders a text input with folder suggestions that stores the folder path.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, and placeholder.
	 */
	buildFolderSuggestSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
		const store = (value: string): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
		};
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.onChange((value) => {
						store(value);
					});

				const suggest = new FolderSuggest(this.app, text.inputEl);
				suggest.onSelectCb = (path) => {
					store(path);
				};
			});
	}

	/**
	 * Renders a comma-separated input that stores trimmed, non-empty entries.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, placeholder, comma-separated initial
	 * value, and valid entries. Other entries are stored, with a Notice.
	 */
	buildListSetting(
		containerEl: HTMLElement,
		field: ListFieldOptions<KeysOfType<TResult, string[]>>
	): void {
		const {
			label,
			defaultValue = '',
			placeholder = '',
			resultKey,
			vocabulary = null
		} = field;
		const store = (value: string[]): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string[]>];
		};
		if (defaultValue) {
			store(parseList(defaultValue));
		}

		new Setting(containerEl)
			.setName(label)
			.setDesc('Comma-separated.')
			.addText((text) => text
				.setPlaceholder(placeholder)
				.setValue(defaultValue)
				.onChange((value) => {
					const values = parseList(value);
					store(values);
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
	 * @param field The label, result key, frontmatter key suggestions are
	 * drawn from, placeholder, and comma-separated initial value.
	 */
	buildListSuggestSetting(
		containerEl: HTMLElement,
		field: ListSuggestFieldOptions<KeysOfType<TResult, string[]>>
	): void {
		const {
			label,
			defaultValue = '',
			frontmatterKey,
			placeholder = '',
			resultKey
		} = field;
		const store = (value: string[]): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string[]>];
		};
		if (defaultValue) {
			store(parseList(defaultValue));
		}

		new Setting(containerEl)
			.setName(label)
			.setDesc('Comma-separated.')
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.setValue(defaultValue)
					.onChange((value) => {
						store(parseList(value));
					});

				const suggest = new ValueSuggest(
					this.app,
					text.inputEl,
					frontmatterKey,
					{ mode: 'list' }
				);
				suggest.onSelectCb = (fullValue) => {
					store(parseList(fullValue));
				};
			});
	}

	/**
	 * Renders one toggle per option and stores
	 * the selected options as an array.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, and toggleable values.
	 */
	buildMultiSelectSetting(
		containerEl: HTMLElement,
		field: ChoiceFieldOptions<KeysOfType<TResult, string[]>>
	): void {
		const {
			label,
			options,
			resultKey
		} = field;
		this.listAt(resultKey);

		new Setting(containerEl).setName(label).setHeading();
		for (const option of options) {
			new Setting(containerEl)
				.setName(option)
				.addToggle((toggle) => toggle.setValue(false).onChange((value) => {
					const selected = new Set(this.listAt(resultKey));

					if (value) {
						selected.add(option);
					} else {
						selected.delete(option);
					}

					this.result[resultKey] =
						Array.from(selected) as TResult[KeysOfType<TResult, string[]>];
				}));
		}
	}

	/**
	 * Renders a note picker that stores one `[[basename]]` wikilink.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, folder restriction, class filter,
	 * and placeholder.
	 */
	buildNoteLinkSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
		const store = (value: string): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
		};
		const current: unknown = this.result[resultKey];

		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text
					.setPlaceholder(placeholder)
					.setValue(typeof current === 'string' ? current : '')
					.onChange((value) => {
						store(value);
					});

				const suggest = new NoteSuggest(
					this.app,
					text.inputEl,
					field
				);
				suggest.onSelectCb = (file) => {
					const wikilink = `[[${ file.basename }]]`;
					store(wikilink);
					text.setValue(wikilink);
				};
			});
	}

	/**
	 * Renders a repeatable note picker that stores
	 * an array of `[[basename]]` wikilinks.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, folder restriction, class filter,
	 * and placeholder.
	 */
	buildNoteListSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions<KeysOfType<TResult, string[]>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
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
							field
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
							entries.splice(index, 1);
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
	 * @param field The label, result key, folder restriction, class filter,
	 * and placeholder.
	 */
	buildNoteSuggestSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
		const store = (value: string): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
		};
		
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text.setPlaceholder(placeholder).onChange((value) => {
					store(value);
				});

				const suggest = new NoteSuggest(
					this.app,
					text.inputEl,
					field
				);
				suggest.onSelectCb = (file) => {
					store(file.basename);
				};
			});
	}

	/**
	 * Renders a text input that starts with the value of its result key.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, and placeholder.
	 */
	buildPrefilledSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
		const current: unknown = this.result[resultKey];
		new Setting(containerEl)
			.setName(label)
			.addText((text) => text
				.setPlaceholder(placeholder)
				.setValue(typeof current === 'string' ? current : '')
				.onChange((value) => {
					this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
				}));
	}

	/**
	 * Renders the fields a schema block adds, storing each in
	 * `result.schemaFields`. Throws when a field name is a result key.
	 * @param containerEl The element the fields render into.
	 * @param field The schema block and the class layout's names.
	 */
	buildSchemaFields(containerEl: HTMLElement, field: SchemaFieldsOptions): void {
		const { base, schema } = field;
		for (const entry of schema?.fields ?? []) {
			if (typeof entry === 'string') {
				continue;
			}
			for (const [name, definition] of Object.entries(entry)) {
				if (!base.includes(name)) {
					this.buildSchemaField(
						containerEl,
						name,
						definition
					);
				}
			}
		}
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
					reportError('create', error);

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
	 * @param field The label, result key, and placeholder.
	 */
	buildTextSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			label,
			placeholder = '',
			resultKey
		} = field;
		new Setting(containerEl)
			.setName(label)
			.addText((text) => text.setPlaceholder(placeholder).onChange((value) => {
				this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
			}));
	}

	/**
	 * Renders a text input with value suggestions drawn from a frontmatter key.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, placeholder, and frontmatter key
	 * suggestions are drawn from.
	 */
	buildTextSuggestSetting(
		containerEl: HTMLElement,
		field: TextSuggestFieldOptions<KeysOfType<TResult, string>>
	): void {
		const {
			frontmatterKey,
			label,
			placeholder = '',
			resultKey
		} = field;
		const store = (value: string): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, string>];
		};
		new Setting(containerEl)
			.setName(label)
			.addText((text) => {
				text.setPlaceholder(placeholder).onChange((value) => {
					store(value);
				});

				const suggest = new ValueSuggest(
					this.app,
					text.inputEl,
					frontmatterKey,
					{ mode: 'single' }
				);
				suggest.onSelectCb = (value) => {
					store(value);
				};
			});
	}

	/**
	 * Renders a single toggle that stores a boolean.
	 * @param containerEl The element the field renders into.
	 * @param field The label, result key, and initial value.
	 */
	buildToggleSetting(
		containerEl: HTMLElement,
		field: ToggleFieldOptions<KeysOfType<TResult, boolean>>
	): void {
		const {
			defaultValue = false,
			label,
			resultKey
		} = field;
		const store = (value: boolean): void => {
			this.result[resultKey] = value as TResult[KeysOfType<TResult, boolean>];
		};
		store(defaultValue);

		new Setting(containerEl)
			.setName(label)
			.addToggle((toggle) => toggle.setValue(defaultValue).onChange((value) => {
				store(value);
			}));
	}

	/**
	 * Renders one added field. The builders write through an accessor on the
	 * result, which is not copied when the result is spread.
	 * @param containerEl The element the field renders into.
	 * @param name The frontmatter key.
	 * @param definition The field definition.
	 */
	private buildSchemaField(
		containerEl: HTMLElement,
		name: string,
		definition: SchemaFieldDefinition
	): void {
		if (name in this.result) {
			throw new Error(`The schema field "${ name }" is a reserved name.`);
		}
		const { schemaFields } = this.result;
		Object.defineProperty(
			this.result,
			name,
			{
				configurable: true,
				get: () => schemaFields[name],
				set: (value: string | string[] | boolean) => {
					schemaFields[name] = value;
				}
			}
		);

		const {
			control,
			expectedClass,
			label,
			options = []
		} = definition;
		const text = name as KeysOfType<TResult, string>;
		const list = name as KeysOfType<TResult, string[]>;

		switch (control) {
			case 'dropdown':
				this.buildDropdownSetting(containerEl, {
					label,
					options,
					resultKey: text
				});
				break;
			case 'list':
				this.buildListSetting(containerEl, { label, resultKey: list });
				break;
			case 'list-suggest':
				this.buildListSuggestSetting(containerEl, {
					frontmatterKey: name,
					label,
					resultKey: list
				});
				break;
			case 'multi-select':
				this.buildMultiSelectSetting(containerEl, {
					label,
					options,
					resultKey: list
				});
				break;
			case 'note-link':
				this.buildNoteLinkSetting(containerEl, {
					expectedClass,
					label,
					resultKey: text
				});
				break;
			case 'note-list':
				this.buildNoteListSetting(containerEl, {
					expectedClass,
					label,
					resultKey: list
				});
				break;
			case 'text':
				this.buildTextSetting(containerEl, { label, resultKey: text });
				break;
			case 'toggle':
				this.buildToggleSetting(containerEl, {
					label,
					resultKey: name as KeysOfType<TResult, boolean>
				});
				break;
		}
	}

	/**
	 * Returns the list stored under a result key, creating an empty one when
	 * there is none. Changes to the returned list change the result.
	 * @param resultKey The key in `this.result`.
	 * @returns The stored list.
	 */
	private listAt(resultKey: KeysOfType<TResult, string[]>): string[] {
		const current: unknown = this.result[resultKey];

		if (Array.isArray(current)) {
			return current as string[];
		}

		const created: string[] = [];
		this.result[resultKey] = created as TResult[KeysOfType<TResult, string[]>];
		return created;
	}

	/**
	 * Returns a shared result key typed as a list key of this modal's result.
	 * @param key The shared key.
	 * @returns The key.
	 */
	private sharedKey(key: keySet): KeysOfType<TResult, string[]> {
		return key as KeysOfType<TResult, string[]>;
	}

	/** Empties the modal content. */
	override onClose(): void {
		this.contentEl.empty();
	}

	/** Renders the shared Affiliations, Context, and Tags fields. */
	override onOpen(): void {
		const { contentEl } = this;
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'affiliations',
			label: 'Affiliations',
			resultKey: this.sharedKey('affiliations')
		});
		this.buildContextSetting(contentEl);
		this.buildListSuggestSetting(contentEl, {
			frontmatterKey: 'tags',
			label: 'Tags',
			resultKey: this.sharedKey('tags')
		});
	}
}

/**
 * Returns the default result of the fields every modal collects.
 * @returns The result.
 */
export function baseModalResult(): BaseModalResult {
	return {
		affiliations: [],
		category: [],
		context: [],
		filename: '',
		schemaFields: {},
		tags: []
	};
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