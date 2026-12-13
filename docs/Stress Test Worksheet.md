---
class: archive
category:
  - documentation
affiliations:
created: 2026-11-29
modified: 2026-11-29
context:
  - "[[Mechanician Spec v2]]"
  - "[[Accession Spec v2]]"
tags:
---

A procedure for stress-testing the built contract, registry, engine, and stock layers in a live vault by creating a class two ways: by extending `BaseClass` (Track A) and by implementing the contract interfaces (Track B).

## Contents
---

```toc
```

## 1. What this exercises
---

| Check | Runs | Needs the contract types | Sees static members | Sees layout keys | Built |
| --- | --- | --- | --- | --- | --- |
| `implements ClassInstance` | compile time | yes | no | no | yes |
| `register(cls)`, argument type-checked | compile time | yes | yes | no | yes |
| Registry guard | at registration | no | yes | yes (well-formedness only) | yes |
| Shape claim checked against `fieldLayout()` | at registration | no | yes | yes | **no** |

- The registry guard validates the static side and the layout's form: a non-empty `classValue`, a `categoryOptions()` returning `null` or strings, a `fieldLayout()` of unique `{ key }` entries, a `resolveFolder()`, and well-formed `accessionRules()`. It does not know which keys a class should carry.
- `createNote()` validates only what it uses, and it does not consult the registry.
- Shape probes (§5) show what an omitted key does today.

Interfaces in the contract: `ClassInstance` (instance side), `ClassStatic` (static side, checked through the type of `register()`'s argument), `BaseOptions`, `AccessionRule`, `FieldLayoutEntry`, `FrontmatterValue`.

## 2. Setup
---

### 2.1 Fixtures

Create these notes. Basenames must be unique in the vault. Wait a few seconds after creating them, because the engine reads target `class` values from Obsidian's metadata cache.

| Path | Frontmatter |
| --- | --- |
| `Stress/Authors/Ada.md` | `class: author`, `works:` (bare key) |
| `Stress/Authors/Brin.md` | `class: author` |
| `Stress/Authors/Broken.md` | `class: author`, `works: oops` |
| `Stress/Notes/Misc.md` | `class: note` |
| `Stress/Collections/Anthology.md` | `class: collection`, `periodical: "[[Weird Tales]]"` |
| `Stress/Periodicals/Weird Tales.md` | `class: periodical` |

Create the folder `Stress/Out/`. Everything the probes create lands there.

### 2.2 Reach the API

Wrap each procedure in a function taking `app`, and call it from whatever entry point your scripts use.

```ts
import type { App } from 'obsidian';
import type { MechanicianApi, MechanicianApiV1 } from '<plugin declarations>/types';

export function getApi(app: App): MechanicianApiV1 {
	const { plugins } = (app as unknown as {
		plugins: { plugins: Record<string, { api: MechanicianApi } | undefined> };
	}).plugins;
	const plugin = plugins.mechanician;
	if (!plugin) {
		throw new Error('Mechanician is not enabled.');
	}
	return plugin.api.v1;
}
```

- `plugin.api` throws `Mechanician has not finished loading.` before the plugin has loaded.
- `<plugin declarations>` is the plugin's emitted declarations. Whether your script project can resolve them and `@lvnacy/mechanician-foundation` is the first thing to observe.

### 2.3 Results log

Copy this table into a note and fill it in as you go.

| Probe | Expected | Observed | Caught by (compile, guard, engine pre-write, engine apply, nothing) |
| --- | --- | --- | --- |

## 3. Track A: extend `BaseClass`
---
### 3.1 The class

The class is built inside a function because `BaseClass` is reached through the API at runtime. The static `strict` flag is the knob probe A7 flips.

```ts
import type { App } from 'obsidian';
import type {
	AccessionRule,
	BaseOptions,
	FieldLayoutEntry,
	FrontmatterValue,
} from '@lvnacy/mechanician-foundation';
import type { MechanicianApiV1 } from '<plugin declarations>/types';

interface PamphletOptions extends BaseOptions {
	authors?: string[];
	collections?: string[];
}

export function buildPamphlet(api: MechanicianApiV1) {
	return class Pamphlet extends api.core.BaseClass {
		static override classValue = 'pamphlet';

		static strict = true;

		static override fieldLayout(): FieldLayoutEntry[] {
			return [
				...api.core.BaseClass.fieldLayout(),
				{ key: 'authors' },
				{ key: 'collections' },
			];
		}

		static accessionRules(): AccessionRule[] {
			const { strict } = Pamphlet;
			return [
				{
					from: ['authors'],
					targetField: 'works',
					targetClass: ['author'],
					values: 'self',
					strict,
				},
				{
					from: ['collections'],
					targetField: 'works',
					targetClass: ['collection'],
					values: 'self',
					strict,
				},
				{
					from: ['collections'],
					through: 'periodical',
					targetField: 'authors',
					targetClass: ['periodical'],
					values: { fields: ['authors'] },
					strict,
				},
			];
		}

		readonly authors: string[];
		readonly collections: string[];

		constructor(app: App, options: PamphletOptions) {
			super(app, options);
			this.authors = options.authors ?? [];
			this.collections = options.collections ?? [];
		}

		override fieldValue(key: string): FrontmatterValue | undefined {
			switch (key) {
				case 'authors':
					return this.authors;
				case 'collections':
					return this.collections;
				default:
					return super.fieldValue(key);
			}
		}
	};
}
```

### 3.2 Run one

```ts
export async function run(app: App, filename: string, authors: string[], collections: string[]) {
	const api = getApi(app);
	const Pamphlet = buildPamphlet(api);
	if (!api.registry.has('pamphlet')) {
		api.registry.register(Pamphlet);
	}
	const result = await api.engine.createNote(
		new Pamphlet(app, { filename, folder: 'Stress/Out', authors, collections })
	);
	console.log(result.accession);
	return result;
}
```

`result.accession` lists `pushed`, `unchanged`, and `skipped`. `BaseClass.create()` returns only the file, so use `api.engine.createNote` when you need that detail.

### 3.3 Probes

Run them in order. Probes that need an altered class say what to change. Revert the change afterward.

| # | Probe | Expected |
| --- | --- | --- |
| A1 | `Pamphlet One`, authors `[[Ada]]`, collections `[[Anthology]]` | File at `Stress/Out/Pamphlet One.md`. Keys in order: `class`, `category`, `affiliations`, `created`, `modified`, `context`, `tags`, `authors`, `collections`. Ada's `works` and Anthology's `works` gain `[[Pamphlet One]]`. Weird Tales `authors` gains `[[Ada]]`. 3 pushed, 0 unchanged. |
| A2 | `Pamphlet Two`, same inputs | 2 pushed (Ada, Anthology), 1 unchanged (Weird Tales `authors`). |
| A3 | Hand-write `[[Stress/Out/Pamphlet Three#intro\|Three]]` into Ada's `works`, then create `Pamphlet Three` for Ada | Rule 1 push is unchanged. Ada's entry stays exactly as you wrote it. |
| A4 | Authors `[[Ada\|A. Lovelace]]` | The note's own `authors` keeps the alias. The push into Weird Tales is the bare `[[Ada]]`, unchanged if already present. |
| A5 | Authors `[[Nobody]]` | Rejects with `Accession rule 1: Cannot resolve [[Nobody]] from Stress/Out/<name>.md.` No file, no pushes. |
| A6 | Authors `[[Misc]]` | Rejects with `Accession rule 1: Misc has class "note"; expected author.` No file. |
| A7 | Set `Pamphlet.strict = false`; authors `[[Nobody]]`, `[[Ada]]` | Note created. Ada pushed. `skipped` has at least 1 entry, one per rule that reads the bad link. One Notice: `Accession skipped N push(es)`. |
| A8 | Authors `[[Broken]]`, `[[Ada]]` | Note exists. Rejects with an `AccessionError` listing Ada's push as landed and Broken's as failed (`The field "works" in Stress/Authors/Broken.md is not a list.`). |
| A9 | Create `Pamphlet One` again | Rejects with `A file already exists at Stress/Out/Pamphlet One.md`. No pushes. |
| A10 | Point `Anthology`'s `periodical` at `[[Gone]]` | Rejects with `Accession rule 3: Cannot resolve [[Gone]] from Stress/Collections/Anthology.md.` The path is the Collection's, which shows the hop resolves relative to the intermediate note. No file. |
| A11 | Add `{ key: 'extra' }` to `fieldLayout()` only | Rejects with `Pamphlet has no value for the layout key "extra".` No file. |
| A12 | Add `{ key: 'authors' }` to the layout twice | Rejects with `Pamphlet: fieldLayout() lists "authors" more than once.` No file. Registration rejects it too. |
| A13 | Remove `authors` from the layout, keep the rules | No error. The note has no `authors` key. Rules 1 and 3 push nothing. Rule 2 still runs. |
| A14 | Override `postCreate(file)`, call `super.postCreate(file)`, then `app.vault.read` Ada's file | Ada's push is already in the file text, so Accession has been applied. |
| A15 | Make that `postCreate` throw | Note exists, pushes landed, `createNote` rejects, no skip Notice. |
| A16 | `new Pamphlet(app, { filename: '' })` | Throws `BaseClass requires a filename.` |
| A17 | `Promise.all` of two `createNote` calls for different pamphlets with the same author | Ada's `works` should hold both. Look for a lost update or a duplicate. |
| A18 | `register(Pamphlet)` twice; then register a subclass that keeps `classValue = 'pamphlet'` | Both throw `Cannot register ...: the class value "pamphlet" is already claimed by Pamphlet.` |

## 4. Track B: implement the interfaces
---

### 4.1 The class

`Zine` does not extend anything. It implements `ClassInstance`, declares the static side by hand, and is handed to the registry and the engine.

```ts
import type { App } from 'obsidian';
import type {
	ClassInstance,
	FieldLayoutEntry,
	FrontmatterValue,
} from '@lvnacy/mechanician-foundation';

interface ZineOptions {
	filename: string;
	issue: number;
}

export class Zine implements ClassInstance {
	static classValue = 'zine';

	static categoryOptions(): string[] | null {
		return null;
	}

	static fieldLayout(): FieldLayoutEntry[] {
		return [
			{ key: 'class' },
			{ key: 'created' },
			{ key: 'issue' },
			{ key: 'tags' },
		];
	}

	static resolveFolder(_app: App): Promise<string> {
		return Promise.resolve('Stress/Out');
	}

	readonly filename: string;
	readonly folder = 'Stress/Out';
	readonly issue: number;

	constructor(_app: App, options: ZineOptions) {
		this.filename = options.filename;
		this.issue = options.issue;
	}

	fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'class':
				return 'zine';
			case 'created':
				return '2026-11-29';
			case 'issue':
				return this.issue;
			case 'tags':
				return ['stress'];
			default:
				return undefined;
		}
	}

	getBody(): string {
		return '# Zine';
	}
}
```

### 4.2 Compile-time probes

These need the contract types. If your scripts are compiled but not typechecked, note whether each error appears at all.

| # | Probe | Expected |
| --- | --- | --- |
| B1 | Delete `getBody()` from `Zine` | Error on `implements ClassInstance`. |
| B2 | Delete `static fieldLayout()`, then `api.registry.register(Zine)` | Error at the `register` call. `implements` alone does not see statics. |
| B3 | Declare `static classValue: string;` with no assignment | Compiles. Registration throws `Zine: needs a non-empty static classValue.` |
| B4 | `api.registry.register(Zine)` as written | Compiles. `registry.list()` includes `zine`. |

### 4.3 Registry guard probes

Bypass the compiler with `as unknown as ClassStatic` and register a malformed class. Each should be denied with the message shown.

| # | Malformation | Expected message |
| --- | --- | --- |
| B5 | `register({} as never)` | `Only a class can be registered.` |
| B6 | No `categoryOptions` | `Zine: needs a static categoryOptions().` |
| B7 | `categoryOptions()` returns `[1]` | `Zine: categoryOptions() must return null or a list of strings.` |
| B8 | `fieldLayout()` returns `{}` | `Zine: fieldLayout() must return a list.` |
| B9 | A layout entry of `{}` | `Zine: every fieldLayout() entry must be { key: string }.` |
| B10 | A repeated layout key | `Zine: fieldLayout() lists "issue" more than once.` |
| B11 | No `resolveFolder` | `Zine: needs a static resolveFolder().` |
| B12 | `accessionRules()` returns `{}` | `Zine: accessionRules() must return a list.` |
| B13 | A rule with no `targetClass` | `Zine: Accession rule 1: "targetClass" must be a non-empty list of class values.` |
| B14 | A rule with `values: 'me'` | `... "values" must be 'self' or { fields: string[] }.` |
| B15 | A rule with `strict: 'yes'` | `... "strict" must be true or false.` |

### 4.4 Engine probes

| # | Probe | Expected |
| --- | --- | --- |
| B16 | `createNote` on a `Zine` that was never registered | Works. The engine does not consult the registry. |
| B17 | Layout key `foo`, `fieldValue('foo')` returns `undefined` | A bare `foo:` line. A bare implementer does not get `BaseClass`'s throw. |
| B18 | Layout with no `class` key | Note is written without `class`. Nothing objects. |
| B19 | `folder = ''` | Note at the vault root as `Zine.md`. |
| B20 | Malformed `accessionRules()` on an unregistered class | `createNote` rejects before writing, with `Zine: Accession rule 1: ...`. The engine validates rules itself. |
| B21 | Add rule 1 from Track A to `Zine` with a layout `authors` key, then `runAccession(zine, rules)` for a filename that has no note | Pushes `[[<filename>]]` into Ada. The creating note need not exist. |
| B22 | Register `Zine`, then another bare class with `classValue = 'zine'` | `Cannot register ...: the class value "zine" is already claimed by Zine.` |

## 5. Shape probes
---

These show what the system does today when a class does not carry the fields its readers expect. No guard compares a layout to a claimed shape, so each probe is expected to pass silently. Record where it should have been caught.

Paste this Dataview query into a note to see the damage:

```dataview
TABLE WITHOUT ID file.link, class, authors
FROM "Stress/Out"
WHERE !class OR !authors
```

| # | Probe | Expected |
| --- | --- | --- |
| S1 | Run A13 | The note appears in the query: no `authors`. Registration and creation both succeeded. |
| S2 | Subclass `Pamphlet` and override `fieldLayout()` to filter out `class` | The subclass is not registered and not checked. Created notes have no `class` and appear in the query. |
| S3 | Override `fieldValue('class')` to return `'zine'` on a `pamphlet` | The note's `class` disagrees with the class's `classValue`. Nothing detects it. |

## 6. Live-vault concerns
---

| # | Probe | What to watch |
| --- | --- | --- |
| L1 | Create a fixture note and immediately run A1 against it | A strict failure such as `has no class` or `Cannot resolve` from a metadata cache that has not indexed the note yet. |
| L2 | Disable and re-enable the plugin | `registry.list()` is empty, so classes must be re-registered. Scripts holding the old `api` object may be stale. |
| L3 | Repeat A1, A5, and B4 on iPadOS | The same results. |
| L4 | Extend `api.core.BaseModal` in a script, open it, submit | The shared Affiliations, Context, and Tags lists render and the submit callback runs. Watch script load order against the plugin. |

## 7. What the results decide
---

| Results | Decides |
| --- | --- |
| Setup, B1 to B4, L4 | Whether the contract types and the plugin's declarations reach your scripts (types-package delivery), and whether extending `BaseModal` at script load works (modal contract). |
| A1 to A12, B16 to B22 | Whether the `createNote` pipeline and Accession behave as specified, including interface names and the field read path. |
| A13 to A15 | The `postCreate` and plan-handoff questions: whether the engine owning the whole pass is acceptable. |
| A18, B5 to B15, B22 | Whether the guard is enough as the registry's foundation. |
| S1 to S3, B16, B18 | Shape guarantee: whether shape claims exist, where they are checked, and whether `createNote` must check them for classes that never register. |
| L1 to L3 | Anything the fake-vault checks could not see. |