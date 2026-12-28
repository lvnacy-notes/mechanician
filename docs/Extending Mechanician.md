---
class: archive
category:
  - documentation
affiliations:
created: 2026-12-26
modified: 2026-12-26
context:
  - "[[Mechanician SPEC]]"
tags:
---

How to build your own note classes, commands, and modals on Mechanician.

## Contents

```toc
```

## 1. The ground rules

### Where the files go

CodeScript Toolkit registers **every** script in its invocable scripts folder as a command. Put only commands there.

```text
<scripts root>/          holds package.json, with the Pact installed (SPEC §2.5)
├── get-api.ts
├── lib/                 classes and modals: not commands
│   ├── grimoire.ts
│   └── grimoire-modal.ts
└── commands/            set this as the invocable scripts folder
    └── create-grimoire.ts
```

A command script exports `buildInvokeCommand(app)` or `invoke(app)`. The command appears as `CodeScript Toolkit: Create grimoire`. If it is missing, open the developer console and look for `Error requiring script:`, which means the module or one of its imports failed to load.

### get-api.ts

```ts
/** @file Reaches the Mechanician API through the plugin instance. */
import type { App } from 'obsidian';
import type { MechanicianApi, MechanicianApiV1 } from '@lvnacy/mechanician-pact';

/**
 * Returns the Mechanician v1 API. Throws when the plugin is not enabled or has
 * not finished loading.
 * @param app The Obsidian app.
 * @returns The API.
 */
export function getApi(app: App): MechanicianApiV1 {
	const { plugins } = (app as unknown as {
		plugins: { plugins: Record<string, { api: MechanicianApi } | undefined> };
	}).plugins;
	const plugin = plugins['mechanician'];
	if (!plugin) {
		throw new Error('Mechanician is not enabled.');
	}
	return plugin.api.v1;
}
```

### Rules

- Call `getApi(app)` inside a function. The API does not exist until the plugin has loaded.
- Import from the Pact with `import type` only. It holds no runtime code.
- A class that is registered or created through the API must extend an orthodox class from that API. Copying the shape is not enough.
- Because the parent class only exists at runtime, export a function that takes `api` and returns your class.
- `class` in frontmatter is how notes are found. Declare your own `classValue` for a new kind of note. Leave it out when you are specializing an existing kind, so queries still match.
- Keep every key of the parent's layout. The SPEC (§3.1) says the engine checks this, but **the code does not**: drop a key and the note is written without it.

## 2. What you override

| Member | What it does |
| --- | --- |
| `static classValue` | The `class` value written and, when your own, claimed at registration. |
| `static categoryOptions()` | A fixed category list, or `null` for free text. |
| `static fieldLayout()` | Frontmatter order, as `{ key }` entries. |
| `static accessionRules()` | Reverse links to write when the note is created. |
| `static resolveFolder(app)` | Where the note goes. Default: the active file's folder. |
| `constructor(app, options)` | Store your own options. Call `super` first. |
| `fieldValue(key)` | The value for each key. Call `super` for keys that are not yours. |
| `getBody()` | The markdown under the frontmatter. |
| `postCreate(file)` | Anything to run after the note is written. |

Every key in the layout needs a value from `fieldValue`, or creation throws. No value or key may hold `#`.

## 3. Extending BaseClass

A new kind of note, with a relational field. When a grimoire is created, its link is added to the `works` list of the chosen `author` note.

```ts
// lib/grimoire.ts
/** @file A note class built directly on BaseClass. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	BaseOptions,
	FieldLayoutEntry,
	FrontmatterValue,
	MechanicianApiV1
} from '@lvnacy/mechanician-pact';

export interface GrimoireOptions extends BaseOptions {
	author?: string;
}

/**
 * Builds the Grimoire class on the served BaseClass.
 * @param api Mechanician's v1 API.
 * @returns The class.
 */
export function defineGrimoire(api: MechanicianApiV1) {
	return class Grimoire extends api.core.BaseClass {
		static override classValue = 'grimoire';

		readonly author: string;

		constructor(app: App, options: GrimoireOptions) {
			super(app, options);
			this.author = options.author ?? '';
		}

		static override categoryOptions(): string[] {
			return ['ritual', 'bestiary'];
		}

		static override fieldLayout(): FieldLayoutEntry[] {
			const base = super.fieldLayout();
			const at = base.findIndex((entry) => 'key' in entry && entry.key === 'context');
			return [...base.slice(0, at), { key: 'author' }, ...base.slice(at)];
		}

		static override accessionRules(): AccessionRule[] {
			return [{
				id: 'grimoire-author',
				from: ['author'],
				targetField: 'works',
				cardinality: 'many',
				targetClass: ['author'],
				values: 'self',
				strict: false
			}];
		}

		override fieldValue(key: string): FrontmatterValue | undefined {
			return key === 'author' ? this.author : super.fieldValue(key);
		}

		override getBody(): string {
			return `# ${ this.filename }\n`;
		}
	};
}
```

About the rule: `from` names the fields on your note that point at targets, `targetField` is the field written on each target, `values: 'self'` pushes a link to your note, and `strict: false` skips with a Notice instead of failing. The [[Accession Specification]] covers `through`, `onConflict`, and `cardinality: 'one'`. The SPEC also mentions a `patchRule` helper for changing inherited rules. It does not exist yet, so return a modified copy of `super.accessionRules()` yourself.

## 4. Custom modals

A modal collects a `result` object and hands it to `onSubmit`.

```ts
// lib/grimoire-modal.ts
/** @file The modal that collects the fields of a new grimoire. */
import type { App } from 'obsidian';
import type { BaseModalResult, MechanicianApiV1 } from '@lvnacy/mechanician-pact';

export interface GrimoireResult extends BaseModalResult {
	author: string;
}

/**
 * Builds the GrimoireModal class on the served BaseModal.
 * @param api Mechanician's v1 API.
 * @param grimoire The class whose categories the modal offers.
 * @returns The modal class.
 */
export function defineGrimoireModal(
	api: MechanicianApiV1,
	grimoire: { categoryOptions(): string[] | null }
) {
	return class GrimoireModal extends api.core.BaseModal<GrimoireResult> {
		constructor(app: App, onSubmit: (result: GrimoireResult) => Promise<void>) {
			super(app, {
				onSubmit,
				result: {
					filename: '',
					category: [],
					affiliations: [],
					context: [],
					tags: [],
					schemaFields: {},
					author: ''
				}
			});
		}

		override onOpen(): void {
			const { contentEl } = this;
			contentEl.createEl('h2', { text: 'New grimoire' });
			this.buildTextSetting(contentEl, { label: 'Filename', resultKey: 'filename' });
			this.buildCategorySetting(contentEl, { objectClass: grimoire });
			this.buildNoteLinkSetting(contentEl, {
				label: 'Author',
				resultKey: 'author',
				expectedClass: ['author']
			});
			super.onOpen(); // Affiliations, Context, Tags
			this.buildSubmitButton(contentEl);
		}
	};
}
```

- `result` needs a default for **every** key the builders write, plus `filename`, `category`, `affiliations`, `context`, `tags`, and `schemaFields`. The API has no helper that builds this object.
- `super.onOpen()` renders Affiliations, Context, and Tags. Call it where you want them.
- Call `buildSubmitButton` last.
- **Throw** inside `onSubmit` to report a failure. The modal stays open with its values. Do not catch and log there as well.
- `BaseModal` does not enforce required fields. Check them in `onSubmit` and throw.

### Builders

Each takes `(containerEl, options)`. Most options are `{ label, resultKey }`.

| Builder | Stores | Extra options |
| --- | --- | --- |
| `buildTextSetting` | string | `placeholder` |
| `buildTextSuggestSetting` | string | `frontmatterKey` |
| `buildListSetting` | string[] | `vocabulary`, `defaultValue` |
| `buildListSuggestSetting` | string[] | `frontmatterKey`, `defaultValue` |
| `buildDropdownSetting` | string | `options`, `onChange` |
| `buildDropdownArraySetting` | string[] | `options` |
| `buildMultiSelectSetting` | string[] | `options` |
| `buildToggleSetting` | boolean | `defaultValue` |
| `buildNoteLinkSetting` | `[[link]]` | `expectedClass`, `folderPath` |
| `buildNoteListSetting` | `[[link]]` list | `expectedClass`, `folderPath` |
| `buildNoteSuggestSetting` | basename | `expectedClass`, `folderPath` |
| `buildFileSuggestSetting` | file path | `placeholder` |
| `buildFolderSuggestSetting` | folder path | `placeholder` |
| `buildCategorySetting` | string[] | takes `{ objectClass }` only |
| `buildContextSetting` | string[] | no options |
| `buildSchemaFields` | `schemaFields` | `base`, `schema` |

### Fields that depend on other fields

Render them into their own container and rebuild it on change:

```ts
const extra = contentEl.createDiv();
this.buildDropdownSetting(contentEl.createDiv(), {
	label: 'Kind',
	resultKey: 'kind',
	options: ['spell', 'curse'],
	onChange: (kind) => {
		extra.empty();
		this.result.target = '';
		if (kind === 'curse') {
			this.buildTextSetting(extra, { label: 'Target', resultKey: 'target' });
		}
	}
});
```

Create the containers in the order you want them on screen.

### Extending a shipped modal

`ImageModal`, `SceneModal`, and the other shipped modals draw their own Create button inside `onOpen`, so anything you add after `super.onOpen()` lands below it. To put fields above the button, extend `BaseModal` and write the whole form.

## 5. The command

Register once: registering a second class under a claimed `classValue` throws, and each run of a script defines a new class.

```ts
// commands/create-grimoire.ts
/** @file The Create grimoire command. */
import type { App, Command } from 'obsidian';
import { getApi } from '../get-api.ts';
import { defineGrimoire } from '../lib/grimoire.ts';
import { defineGrimoireModal } from '../lib/grimoire-modal.ts';

const COMMAND_ID = 'create-grimoire';

export function buildInvokeCommand(app: App): Command {
	return {
		id: COMMAND_ID,
		name: 'Create grimoire',
		callback: () => {
			const api = getApi(app);
			try {
				const Grimoire = defineGrimoire(api);
				if (!api.registry.has(Grimoire.classValue)) {
					api.registry.register(Grimoire);
				}
				const GrimoireModal = defineGrimoireModal(api, Grimoire);
				new GrimoireModal(app, async (result) => {
					const folder = await Grimoire.resolveFolder(app);
					const file = await new Grimoire(app, { ...result, folder }).create();
					await app.workspace.getLeaf(false).openFile(file);
				}).open();
			} catch (error) {
				api.core.reportError(COMMAND_ID, error);
			}
		}
	};
}
```

## 6. Extending other classes

### A specialized Image

It declares no `classValue`, so its notes are still `class: image`.

```ts
// lib/cover.ts
/** @file An Image note for book covers, with the artist. */
import type { App } from 'obsidian';
import type {
	FieldLayoutEntry,
	FrontmatterValue,
	ImageOptions,
	MechanicianApiV1
} from '@lvnacy/mechanician-pact';

export interface CoverOptions extends ImageOptions {
	artist?: string;
}

export function defineCover(api: MechanicianApiV1) {
	return class Cover extends api.core.Image {
		readonly artist: string;

		constructor(app: App, options: CoverOptions) {
			super(app, options);
			this.artist = options.artist ?? '';
		}

		static override fieldLayout(): FieldLayoutEntry[] {
			return [...super.fieldLayout(), { key: 'artist' }];
		}

		override fieldValue(key: string): FrontmatterValue | undefined {
			return key === 'artist' ? this.artist : super.fieldValue(key);
		}
	};
}
```

### A specialized Story

```ts
// lib/house-story.ts
/** @file A Story with a pen name and a house section in its body. */
import type { App } from 'obsidian';
import type {
	FieldLayoutEntry,
	FrontmatterValue,
	MechanicianApiV1,
	StoryOptions
} from '@lvnacy/mechanician-pact';

export interface HouseStoryOptions extends StoryOptions {
	penName?: string;
}

export function defineHouseStory(api: MechanicianApiV1) {
	return class HouseStory extends api.creative.Story {
		readonly penName: string;

		constructor(app: App, options: HouseStoryOptions) {
			super(app, options);
			this.penName = options.penName ?? '';
		}

		static override fieldLayout(): FieldLayoutEntry[] {
			return [...super.fieldLayout(), { key: 'pen-name' }];
		}

		override fieldValue(key: string): FrontmatterValue | undefined {
			return key === 'pen-name' ? this.penName : super.fieldValue(key);
		}

		override getBody(): string {
			return `${ super.getBody() }\n\n## house notes\n`;
		}
	};
}
```

`create()` on this writes **only the story note**. Stages, manuscripts, and the archive come from the `creative-create-story` command, which you can then run on it. That command repairs with the orthodox `Story`: it keeps your `pen-name` key and text outside the `%% mechanician:… %%` markers, and it rewrites what is inside them. Put your own body content outside the markers.

### Archive

Override `integrityChecks()` and `snapshotChecks()`, each returning `{ label, script }` entries, where `script` is DataviewJS. Pass `moduleTag` in the options.

## 7. Using schemas from a script

A script loads the schema itself and passes the block in:

```ts
const schemas = await api.schema.loadSchema({
	app,
	folder,                 // the container folder, or null for the vault schema only
	classes: ['grimoire'],  // block names allowed; any other block throws
	vaultSchemaPath: ''
});
const note = new Grimoire(app, { ...result, folder: folder.path, schema: schemas.grimoire });
```

In the modal, pass the block to `buildSchemaFields(contentEl, { schema, base })`, where `base` lists your layout's keys.

## 8. Adding a module to the plugin itself

For code that ships with Mechanician rather than living in your vault:

1. Lay it out per SPEC §1.3: `bestiary/<module>/assets/`, helper directories, `command-*.ts`, and `register.ts`.
2. One class per file. Put the option types in `packages/pact`.
3. Export from `bestiary/index.ts`, then register classes and commands in `runtime.ts`.
4. Add anything public to `api/v1/index.ts` and to the API types in the Pact.
5. Run `pnpm lint`, `typecheck`, `test:ratchet`, and `build`.