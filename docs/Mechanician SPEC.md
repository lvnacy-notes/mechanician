---
class: archive
category:
  - specification
affiliations:
git-repo-url: https://github.com/lvnacy-notes/mechanician
created: 2026-11-25
modified: 2026-12-25
context:
  - "[[Apparatus Module Taxonomy]]"
  - "[[Apparatus Status Taxonomy]]"
  - "[[Library Accession Trigger Map]]"
  - "[[Entity.js Specification]]"
  - "[[Works.js Specification]]"
tags:
---

Mechanician: the pact heterodox code builds against, an engine that registers and validates classes and runs Accession, a rulebook of Accession rules, and the bestiary of orthodox classes.

## Contents
---

```toc
```

## 1. Scope and Purpose

Where this document and [[Code Style Guide]] conflict, this document takes precedence.

A line marked **[Settled]** records a decision that is not reopened. A revision keeps the line and its marker.

`.codex` is retired when Mechanician ships. **[Settled]**

Mechanician is the Apparatus operator within an Obsidian vault. It provides all the commands to scaffold Apparatus modules, instantiate notes pertaining to those modules, and registers and validates heterodox classes.

- Mechanician exposes the shape of its classes as a Pact. Heterodox code, written in TypeScript and compiled by CodeScript Toolkit, builds on it by extending from an orthodox class. **[Settled]**
- The engine operates on orthodox and heterodox classes, all on the `BaseClass` chain. See [[#3. Engine]].
- The analysis surface is frontmatter: `class`, `category`, `affiliations`, status properties, and relational fields. A note written through the engine carries them in the order its layout defines, so Dataview queries and any other service analyzing frontmatter apply to externally built classes unchanged.

### 1.1 Definitions


| Term        | Definition                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------- |
| accession   | the process by which note linking is automated.                                             |
| bestiary    | the layer of orthodox classes, organized by module                                          |
| curator     | any user making use of Mechanician to scaffold and instantiate Apparatus modules and notes. |
| heterodox   | a custom class extending from an orthodox class                                             |
| implementer | a curator extending from an orthodox class                                                  |
| orthodox    | any class, layer, rule, or operational effect shipping with Mechanician                     |
| pact        | a contract, written in blood. In this case, written in code.                                |
| rulebook    | the layer of named Accession rules that classes pick from                                   |


### 1.2 Project Organization

The repository is a workspace: `apps/mechanician` is the plugin, `packages/pact` holds the Pact types and is consumed by external builders, and `tooling` holds the configs shared by both, except `.gitignore`, which stays at the repository root. Folders for content not yet built are created when the content lands.

**Rationale for a workspace.** The installed plugin is compiled JavaScript and carries no type declarations, so builders receive the pact as a separate package.

```sh
apps/
└── mechanician/
    ├── main.ts
    ├── runtime.ts
    ├── types.ts
    ├── api/v1/
    ├── rulebook/
    ├── engine/
    │   ├── pipeline/
    │   ├── accession/
    │   ├── frontmatter/
    │   ├── resolution/
    │   ├── errors/
    │   ├── registry/
    │   ├── schema/
    │   └── containers/
    ├── bestiary/
    │   ├── core/
    │   ├── creative/
    │   ├── library/
    │   └── publication/
    ├── catalog?/  # tbd
    ├── settings/
    └── test/
packages/
└── pact/
tooling/
```

| Layer | May import |
| --- | --- |
| `pact` | Itself, and type-only imports from `obsidian`. |
| `engine` | `pact`. |
| `rulebook` | `pact`. |
| `bestiary` | `pact`, `engine`, `rulebook`, and the orthodox classes on its own inheritance chain. |
| `api`, `runtime`, `main` | Any layer. |

- `pact` contains no runtime values. Its files may reference one another.
- `engine` and `bestiary` import from the Pact directly. A consumer façade is not ruled out.
- Orthodox classes claim their `class` values through the engine at load.
- An orthodox class imports another orthodox class along its inheritance chain. A leaf may import its parents, including a parent in another module, but may not import a sibling or another chain. For example, Library's `person` imports from Core's `person` but cannot import from Core's `image`, nor Library's `place`.
- The [[#4. Accession rulebook|rulebook]] is not a class. Every orthodox class may import it, whatever its chain or module.
- The plugin's exported types live in `types.ts`, which imports the other layers by type only.
- `typescript` stays at 5.9.3 until `typescript-eslint` supports TypeScript 7. Development runs `typecheck` and `typecheck:fast`, and CI runs `typecheck`. **[Settled]**
- The root `prepare` script and the devcontainer's `postCreateCommand` build the Pact. Builds are not committed. **[Settled]**
- Each directory directly below `apps/mechanician`, other than `api`, `settings`, and `test`, has a root barrel, `index.ts`, that exports its modules. Code outside the directory imports through that barrel. Code inside the directory imports the module directly, which avoids cycles and keeps orthodox classes to their inheritance chains. The only other barrels among these directories are `bestiary/core/controls/index.ts` and `engine/registry/index.ts`. **[Settled]**

### 1.3 Bestiary Organization

```sh
module/							# core, creative, library, etc
├── assets/						# all object and modal classes
├── auxiliary/					# controls/ jigs/ whatever;
# helper modules are organized into their own directories as needed
├── command-some-command.ts		# all command modules live at the root of the module directory
└── register.ts					# module command registration
```

## 2. Pact

The Pact is the foundation upon which Mechanician bases its operations. All orthodox class design, as well as heterodox code operating through Mechanician begins here.

### 2.1 Shape

- The Pact is a set of declarations: every orthodox class the API serves, the static clauses (§2.2), the instance clauses (§2.3), and descriptors (§2.4), alongside the options and result types of §7.8. **[Settled]**
- The compiled plugin ships no type declarations, so curators receive the Pact as a separate package. The engine validates a class's static clauses with handwritten guards at registration, as schema validation does (§7.7.1).

### 2.2 Static clauses

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `classValue` | static | The `class` frontmatter value the class writes. | A class that extends an orthodox class keeps its parent's value, so queries keyed on `class` continue to apply. |
| `categoryOptions()` | hook | Closed category vocabulary, or `null` for free text. A schema's category additions (§7.7.1) are added on top of this list. **[Settled]** | — |
| `fieldLayout()` | hook | Ordered `FieldLayoutEntry` list, readable without running a constructor or a resolver (§7.7.4). | — |
| `resolveFolder(app)` | hook | Resolves the folder a note is created in. | — |
| `accessionRules()` | hook | Returns the class's `AccessionRule` list (§2.4). `BaseClass` returns an empty list; a class with rules overrides it. | The empty default lets the engine call it on every class, and a class with no relational fields declares nothing. |
| Constructor | static | `new (app, options)`, with options extending `BaseOptions` (§7.8). | — |

`BaseClass` also has the static `findIdentityAffiliation(app, file, prefixes)`, which returns the first of a note's `affiliations` that starts with one of the prefixes, or `undefined`. A referencing note copies the value rather than retyping it. Registration does not require it.

### 2.3 Instance clauses

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `filename` | instance | The note's name without extension. The `self` value of an Accession rule links to it. | — |
| `folder` | instance | The folder the note is created in. | — |
| `fieldValue(key)` | hook | The value written for a layout key (§7.9). | — |
| `getBody()` | hook | The note body. | — |
| `postCreate()` | hook | Runs after the file write succeeds and the engine has applied the class's Accession rules. No-op on `BaseClass`. | — |

The table lists what the engine reads from any note object. A `BaseClass` instance also carries `app`, `category`, `affiliations`, `context`, `tags`, `path`, and `create()`.

### 2.4 `AccessionRule`

```ts
interface AccessionRule {
	// Names the rule within its class's rule list.
	id: string;
	// Fields on the creating note whose links identify the target notes.
	from: string[];
	// Field read off each target; its links, resolved relative to that target, become the notes pushed into.
	through?: string;
	// Relational field on the target that receives the push.
	targetField: string;
	// 'one' writes a link to a text field; 'many' appends to a list field.
	cardinality: 'one' | 'many';
	// Lets a 'one' rule replace a different value. releaseFrom is cleared on the previous note; recordIn keeps the chain.
	onConflict?: { releaseFrom: string; recordIn?: string };
	// Values of `class` the pushed-into note may have.
	targetClass: string[];
	// `'self'` pushes a link to the creating note; `{ fields }` pushes the links held in those fields of the creating note. Every pushed link is a bare `[[basename]]`.
	values: 'self' | { fields: string[] };
	// When true, an unresolvable link, a class mismatch, or a cardinality conflict is an error; when false, the push is skipped and reported.
	strict: boolean;
}
```

- A class declares its rules and the engine performs them. Behavior of each member is specified in [[Accession Specification]] §2–§4. **[Settled]**
- A subclass extends a parent's rules by returning a modified copy of them from its own `accessionRules()`. `patchRule` (§4) changes one rule by its `id`.
- `cardinality` is required on every rule. Without `onConflict`, a `'one'` field naming a different note is not overwritten: a strict rule fails and a lenient rule skips, and both raise a Notice. One `targetField` has one cardinality in a rule list. **[Settled]**
- A link in a `from` or `values.fields` field that names no note fails a strict rule. A lenient rule drops it from the created note and raises a Notice. **[Settled]**
- A modal fills every field a rule reads through `from` or `values.fields` with a note picker: `buildNoteLinkSetting` for one link, `buildNoteListSetting` for several, filtered by `class` where the class is fixed. A note must exist before another can pick it, so creation order determines what Accession can link. Typed text that was not picked is not completed or matched; the rules apply to it as entered. **[Settled]**
- A note picker lists each note by its path from the vault root. **[Settled]**
- A rule's `from` and `values.fields` name fields in the class's `fieldLayout()`, or the class is rejected. A failed push is reported and does not stop note creation. **[Settled]**
- `id` is required on every rule. A class's rule list holds each `id` once, and the engine rejects a list that repeats one. Errors name a rule by its `id`. **[Settled]**
- `targetClass` is required on every rule. A rule that names no class pushes into any note it reaches.

### 2.5 Package availability

CodeScript Toolkit loads packages from the `node_modules` of its configured scripts folder. A curator sets the scripts folder (for example `vaultRoot/customLogic/scripts`), adds a `package.json`, and installs the Pact. **[Settled]**

```sh
# npm
npm i -D @lvnacy/mechanician-pact

# pnpm
pnpm i -D @lvnacy/mechanician-pact
```

See [CodeScript Toolkit: NPM Modules](https://mnaoumov.dev/obsidian-codescript-toolkit/vault/modules-you-did-not-write/npm-modules/).

### 2.6 Pact evolution

- Within a version, changes are additive (§7.9). A member added to a pact interface after its version ships is optional, and the engine tolerates its absence. A required member ships as a new version namespace.

**Rationale.** A heterodox class compiled against a shipped version must keep compiling and running.

## 3. Engine

### 3.1 Registry

- Registration is the engine's admission step. Every orthodox class registers at load. A script registers each heterodox class it defines through the API. **[Settled]**
- The API registers and creates only classes that extend an orthodox class. **[Settled]**
- The API layer makes that check, because `engine` cannot import `bestiary` (§1.2). **[Settled]**
- Registration validates the class's static clauses (§2.2) with handwritten guards. A class that fails throws and does not register.
- Registration claims a `class` value only for a class that declares its own `classValue`. A class that extends an orthodox class and keeps its parent's `class` value claims nothing and is still validated. A `class` value already claimed by another class throws.
- Notes are found by frontmatter `class`, not by JavaScript class: an extender ships its own creation command—for example `pulpfiction-create-monograph`, which instantiates a `Pulp-Fiction-Monograph`—so subclass discovery is unnecessary in orthodox commands.
- At creation, the engine checks that the class's `fieldLayout()` contains every key of its orthodox parent's layout before it plans rules.
- The relationship to [[Apparatus Module Taxonomy]] and the module a new class belongs to are open (§6).

### 3.2 Functions

Existing `api.v1` namespaces for schema loading, layout, and resolvers are unchanged (§7.9).

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `runAccession(source, rules)` | function | Runs a rule list for a created note. Behavior is specified in [[Accession Specification]]. | Exposed directly so any code can run rules wherever it sets them up. |

### 3.3 Accession entry points

- Orthodox and heterodox classes: `BaseClass.create()` creates the note through the engine, which plans the class's rules before the file is written, applies them after it, and then calls `postCreate()`. **[Settled]**
- Any code: `runAccession()`, which plans and applies for a note that already exists.

### 3.4 Errors

- The engine throws, with messages written for the user. The command's error boundary reports once through `reportError` (§7.11).
- A lenient skip is a non-fatal condition: one `Notice`, with `console.warn` when the detail helps (§7.11).
- Audit and replay of Accession are planned ([[Accession Specification]] §6).

### 3.5 Frontmatter writing

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `buildFrontmatterBlock(fields)` | function | Renders the frontmatter block in key order, serializing each value with Obsidian's `stringifyYaml`. An empty value renders as a bare key. Throws on a list holding a list or mapping. | Obsidian's serializer quotes values as Obsidian reads them. **[Settled]** |
| `assertNoHash(key, value)` | function | Throws when a key or any string in a value holds `#`. Applied to every written field and every Accession value. | `#` does not belong in Obsidian frontmatter. **[Settled]** |

## 4. Accession rulebook

The rulebook is an orthodox layer (§1.1) that holds named `AccessionRule` definitions. A class gets rules by inheriting a parent's through `super.accessionRules()`, by picking rules from the rulebook, or by both. Rules are data. The rulebook holds no execution code, and the engine alone plans and applies them (§3), so every class's pass keeps the plan-before-write order.

- Every orthodox class may import the rulebook, whatever its inheritance chain or module (§1.1).
- The API serves the rulebook, so an extending class draws from it as an orthodox class does.
- A rule list may mix inherited and picked rules.

| Member | Kind | Purpose                                                                                                                                                      | Rationale |
| --- | --- | --- | --- |
| `pickRules(ids)` | function | Returns the rulebook's rules named by `ids`. Throws when an id is not in the rulebook.                                                                       | A leaf takes the rules that apply to it and no others. |
| `patchRule(rules, id, patch)` | function | Returns a new list in which the rule named `id` takes the fields `patch(rule)` returns. The rule keeps its `id`. Throws when no rule in `rules` has that id. | `patch` is a function of the existing rule so a subclass can add to a parent's list without restating it. `Interview` appends `interviewer` and `interviewee` to the `from` of the two `Works` rules that read author fields (§5.2). |

**Rationale for picking.** Inheritance gives every subclass every rule of its parent. `Works` fits that, because every Library leaf takes every `Works` rule. The Entity rules (§5.3) do not: `part-of` to `membership` applies to all three `Constituent` leaves, `founder` to `founded` applies to two of them, and each remaining rule belongs to one leaf. A leaf picks the rules it needs.

**Rationale for a shared layer.** Core, Creative, and Library classes sit on different inheritance chains and need the same rule definitions. A rulebook inside one chain could be imported only by that chain (§1.1), and each module would restate the Entity rules.

## 5. Bestiary

### 5.1 Orthodox classes

- An orthodox class is any class that ships inside Mechanician: the shared bases (`BaseClass`, `BaseModal`), intermediates such as `Works`, and leaves such as `Scene` and `Monograph`. External code built on the pact is not part of the bestiary.
- Orthodox classes implement the pact and extend `BaseClass`. The class vocabulary by module is in [[Apparatus Module Taxonomy]]; the classes the API serves are in §7.9.
- `BaseClass` returns an empty rule list by default. Its `create()` runs the engine's pass (§3.3). An override of `postCreate()` has no part in the pushes.

### 5.2 Library rules

All rules are strict and have `cardinality: 'many'`. The last column maps each rule to [[Library Accession Trigger Map]] §3.

| Declared on | `from` | `through` | `targetField` | `targetClass` | `values` | Map row |
| --- | --- | --- | --- | --- | --- | --- |
| `Collection` | `periodical` | — | `collections` | `periodical` | `self` | 1 |
| `Works` | `authors`, `editors`, `translators` | — | `works` | `author` | `self` | 2 |
| `Works` | `authors`, `editors`, `translators` | — | `collections` | `author` | fields: `collections` | 3 |
| `Works` | `collections` | — | `works` | `collection` | `self` | 4 |
| `Works` | `collections` | — | `authors` | `collection` | fields: `authors` | 5 |
| `Works` | `collections` | `periodical` | `authors` | `periodical` | fields: `authors` | 6 |

- `Interview` extends the `from` list of the two `Works` rules that read author fields (map rows 2 and 3) with `interviewer` and `interviewee`.

### 5.3 Entity rules

Declared with `Entity`, in Core. Rules have `cardinality: 'many'` except the ownership claim below. Strictness follows [[Entity.js Specification]] §5. The last column maps each rule to that section's rows.

| Declared on | `from` | `targetField` | `targetClass` | `values` | `strict` | Entity row |
| --- | --- | --- | --- | --- | --- | --- |
| `Person`, `Organization`, `Belief-System` | `part-of` | `membership` | `organization`, `belief-system` | `self` | true | 1 |
| `Person` | `allies` | `allies` | `person` | `self` | false | 2 |
| `Person` | `rivals` | `rivals` | `person` | `self` | false | 2 |
| `Event` | `participants` | `events` | `person`, `organization` | `self` | false | 3 |
| `Event` | `timeline` | `events` | `timeline` | `self` | false | 4 |
| `Artifact` | `possessor` | `possessions` | `person`, `organization` | `self` | false | 5 |
| `Organization`, `Belief-System` | `founder` | `founded` | `person`, `organization`, `belief-system` | `self` | false | 6 |

The ownership claim transfers an `Artifact` to a newly created owner.

| Declared on | `from` | `targetField` | `targetClass` | `values` | `strict` | `cardinality` | `onConflict` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `Person`, `Organization` | `possessions` | `possessor` | `artifact` | `self` | false | `one` | `releaseFrom: 'possessions'`, `recordIn: 'former-possessors'` **[Settled]** |

`Artifact` carries `possessor` as a single link and `former-possessors` as a list. The `Person` and `Organization` modals collect `possessions`. **[Settled]**

### 5.4 Other modules

This document specifies no Accession rules for Creative or Publication.

## 6. Open Items
---

### 6.1 Unresolved

1. **Names.** The interface names and the engine function names.
2. **Registry.** The relationship to [[Apparatus Module Taxonomy]] (whether a new class value must be added there), and the module a new class belongs to.
3. **Placement of carried content.** §7 holds content whose place relative to §2–§5 is undecided.
4. **Library documentation.** [[Library Accession Trigger Map]], [[Works.js Specification]] §5, and `Library Module` §3 restate the Library rules in prose. Once the rules in §5.2 are the source, those restatements need reconciling.
5. **Taxonomy gap.** `author` and `library` are class values in use and are absent from the class tables of [[Apparatus Module Taxonomy]].
6. **Custom modals.** To settle before the version freezes: whether `ControlName` is derived from the builders so the two cannot drift (`buildDateSetting` has no schema control, and it is unclear whether the array-valued `buildSingleSelectSetting` overlaps `dropdown`); whether the schema field renderer, absent from the `core` namespace table of §7.9, is exposed on `api.v1`; how a heterodox class's modal is held to layout order and the awaited submit; and the load-order effect of every external modal extending `BaseModal` at module load (unverified for CodeScript Toolkit).
7. **Accession rulebook placement and naming.** The rulebook's folder name and location, the name of its layer in §1.1, the `api.v1` namespace that serves it, and the naming convention for rule ids.
8. **Rulebook membership.** Whether every rule in §5.2 and §5.3 is a rulebook entry, or only the rules that more than one class picks. The id of each orthodox rule.
9. **Removing an inherited rule.** No orthodox rule requires a class to drop a rule it inherits, so no member removes one. A removal member is added if a class needs it.
10. **Schema note instructions.** The full wording of the instruction text in the scaffolded schema note (§7.7.2).
11. **`BaseClass` specification.** [[BaseClass.js Specification]] describes the `.codex` class. It needs a rewrite that guides the Bestiary tooling. This document takes precedence over it.

### 6.2 Porting the `.codex` Accession scripts

Planned. Behavior that differs when `Works.postCreate()` and its siblings become rule declarations run by the engine:

| Behavior | `.codex` today | Engine |
| --- | --- | --- |
| Resolution timing | Authors and collections resolve before any push; the periodical resolves inside the collection loop, after pushes have begun. | Every resolution, including `through`, completes before the note is written. |
| Strict link failure | The note is already written when the failure throws. | No note is written and nothing is pushed. |
| `through` link resolution | Resolved relative to the Work's path. | Resolved relative to the intermediate note's path. |
| Dedupe | Exact string match. | By note basename, comparing existing entries with alias, heading, and path removed. |
| Map rows 5 and 6 value | The Work's `authors` strings as written. | Each author resolved to its note and pushed as `[[basename]]`. |
| Class checks | None. | `targetClass` validated per rule. |
| Failure | The first throw ends the pass. | All pushes are attempted, then one aggregate error. |
| `interviewer`, `interviewee` | Read by `Works` with `?? []`. | Declared by `Interview` (§5.2). |
| Lenient miss (Entity) | Logged with `Log.error`. | Non-fatal `Notice` (§3.4). |

## 7. Needs Sorting
---

Where each part of this section belongs is undecided.

### 7.1 Scope, identity, and development kit

Mechanician builds and runs the LVNACY Apparatus without being it. It is written for the curator's own vaults and is not marketed. External code built on its pact is covered in §1.

| Concern | Behavior |
| --- | --- |
| Mobile | Commands are registered with `addCommand()` in a plugin with `isDesktopOnly: false`, so they run on Desktop and Mobile. |
| Distribution | One plugin install per vault, updated through the plugin lifecycle. |
| Command location | Each module registers its own commands from its own folder. No central command directory exists. |

**Not goals**

- The plugin does not depend on CodeScript Toolkit for its own commands. It does not remove or forbid CodeScript Toolkit, which compiles external code built on the pact (§1).
- The plugin does not manage anything outside the objects it owns, and it does not take over the curator's explorer sorting. `Story` and `Manuscript` write a `sorting-spec` property into the notes they scaffold, for the Custom File Explorer sorting plugin to consume; no other `sorting-spec` is read or written.
- The plugin does not migrate existing notes. Frontmatter migration is Archivist's, and body reconciliation is manual (Existing Note Migration Worksheet §3 and §5). Migrating existing notes is a planned future update, preferably before `Entity` ships.

**Identity.** The display name is **Mechanician**: a builder and operator of machines, for a plugin that builds and runs the Apparatus without being it. The id is `mechanician`, final: it cannot change once the plugin is accepted into the community hub, and in practice it cannot change once generated notes exist, because the id is the handle those notes use to reach the plugin's API (§7.9).

**Development kit.** The plugin is built from the curator's plugin template:

- esbuild bundles `main.ts` to CommonJS in `dist/` with `obsidian` external.
- `tsc --noEmit` runs before every production build.
- ESLint and Vitest (against `obsidian-test-mocks`) are configured.
- The code meets the conditions for acceptance into the community plugin hub.
- The template's `package.json`, `tsconfig.json`, `eslint.config.js`, `esbuild.config.js`, and `vitest.config.js` are used as-is, apart from the edits stated in §7.3 and §7.5.
- The `package.json` files inside `.codex/` and `.commands/` carry only `type: module`, are unrelated to the template, and are ignored.

### 7.2 Plugin shape

- One plugin. Core is always on.
- Library, Creative, and Publication are per-vault toggles. A vault may be story-only, stories plus libraries, or all three; one vault currently uses Publication.
- A vault is a container of modules, not a module. A single vault may hold many stories, libraries, and publications.
- Toggle state lives in the plugin's `data.json`, which is per-vault.
- Each module exposes a `register(plugin)` function that calls `addCommand()` for its commands and returns its folder menu entries. Core's `register` adds the one Mechanician submenu that holds every module's entries. The plugin's runtime calls each enabled module's `register`. `main.ts` is lifecycle only. **[Settled]**
- All code is free of Node and Electron APIs.

**Rationale for one plugin.** Library and Creative both extend `BaseClass`. Separate plugins would force either duplicate copies of Core (breaking `instanceof` and shared state) or runtime class lookup across plugins (load-order dependence, no static imports).

**Ship order**

1. The first release ships Core, including `Entity`, and Creative. `Entity` is built before Core is complete. **[Settled]**
2. The Library pass waits until `Entity` has been built. Library is then reviewed, fixed, and shipped in a later release. **[Settled]**
4. Publication tooling has not been started.

**Build order:** the base work, then Creative, then `Entity`. **[Settled]**

`Entity` is added to this spec before Core is complete. The Library specification is drafted as a supplement that adds on to this one.

**First-release commands:** `core-create-image`, `creative-create-story`, `creative-create-scene`, `creative-create-manuscript`, and `creative-create-scene-templates` (§7.10.1).

**Settings.** One settings tab with a toggle per shipped module, plus the settings named in §7.7.6 and §7.10.1. Core has no toggle. Only Creative appears in the first release. A module's commands are visible only while its toggle is on, enforced in each command's `checkCallback`.

**Bundled documentation.** Every vault and module has an `ARCHIVE/`. The documentation bundle gives a user the nomenclature and taxonomy needed to make informed decisions when naming custom category values.

- The bundle is `Apparatus Docs/`. It holds the Module, Status, and Affiliations taxonomy guides and the vault-level schema note.
- When the plugin is enabled, it copies the bundle into the `ARCHIVE/` at the vault root, creating `ARCHIVE/` if it does not exist.
- The guides are refreshed when the plugin updates.
- Class specifications are not part of the automatic copy. A settings button, which the curator presses, copies the class specifications of the shipped modules (Core and Creative in the first release) into `ARCHIVE/Apparatus Docs/`. On a plugin update, class specifications found in that folder are updated; if none are found, nothing is copied.
- Each class specification is imported from beside its class through the same `.md` loader as the guides (§7.3).

### 7.3 Docs bundle build note

- **Docs bundle.** The guides and the vault-level schema note are embedded through esbuild's `text` loader for `.md` files (`loader: { '.md': 'text' }`), with a `declare module '*.md'` type declaration and a small Vite plugin in the Vitest config so tests resolve the same imports. These are the only edits to the template's `esbuild.config.js` and `vitest.config.js`.

### 7.4 Containers

- A **container** is a folder whose root holds a **container note**: a note with `class: library`, `class: story`, or `class: publication`, and the boolean property `container: true`. A note without the property is not a container note, whatever its class, so a folder can hold any number of catalog cards. **[Settled]**
- The file name of a container note does not identify it. A scaffold prefills the name with the folder name, and the curator can change it. It asks for the title separately, prefilled with the folder name.
- A scaffold never adopts an existing note. It is cancelled when the chosen name is taken.
- `container: true` is added to existing container notes by hand. The curator also removes it from a copy of a container note that serves as a card.
- Module operations are scoped to their container, except the commands that scaffold the container itself and `creative-create-scene`.
- Containers nest without limit and across all module types. The container type stays correct at each level: library commands run only inside a library and story commands only inside a story. A library nested in a story exposes library commands inside the library, while the story's own folder structure continues to default to story commands.
- One folder never holds two container notes. If one does, the operation is cancelled: an error is thrown and surfaced as an Obsidian `Notice`.
- Scaffolding needs only a folder containing a blank note. It is anchored on an active note (for example the README of a git-submodule folder), so a module stays portable as a self-contained folder.

#### Command visibility

| Command kind | Visible when | Examples |
| --- | --- | --- |
| Operational | The active file is inside a container of the matching type. | `library-create-article`, `creative-create-manuscript`, `creative-create-scene-templates` |
| Scaffold | For `creative-create-story`, also anywhere inside a story, to repair it. Otherwise the active note sits in the folder that will become the container, and that folder holds no container note of any type. | `library-create-library`, `creative-create-story` |
| Container-free | Always. | `core-create-image`, `creative-create-scene` |

- `creative-create-scene` uses a story's schema and stages when run inside one, and the vault schema alone anywhere else. Inside a manuscript folder, the form starts with that manuscript's stage, status, and tags.
- From the command palette, `creative-create-story` repairs the nearest enclosing story. It creates a story only where no story is the nearest container. **[Settled]**
- A folder that already holds a container note shows no scaffold command of any type, so the plugin cannot create a second container note in a folder.
- The check runs again when the command executes, because the folder may have changed since the palette was drawn.

#### Folder menu

A folder's context menu offers `Create <container>`, in a Mechanician submenu, for each container type the plugin scaffolds. **[Settled]**

- Only the folder's direct children are checked. Enclosing containers do not matter, so this is how a container is nested inside another of any type.
- On a folder holding a container note of that type, the item repairs it.
- The item is absent on the vault root and on a folder holding a container note of another type.
- On a folder holding two container notes, running it throws the one-note error.

#### Stories are rebuildable

`creative-create-story`, `creative-create-manuscript`, and `creative-create-scene-templates` are safe to run again. **[Settled]**

- They add missing folders, notes, and frontmatter keys. A filled value is never replaced, and no stage is removed.
- Generated dashboard sections sit between `%% mechanician:<section> %%` markers. A rebuild replaces them and appends the missing ones. Text outside markers is kept.
- Changes to an existing story are listed for confirmation first.
- `creative-create-story` fills the stages of the story's category. `creative-create-manuscript` adds a stage before `final`, or repairs a named one.
- Naming a new stage `final` renames the old one to the next numbered edit, with its scenes.
- A story holds at most seven stages, `final` included, and numbered edits stop at `5th-edit`.
- A serial cannot be converted to or from another category. Serial is tied to the Publication module (`column` category `serial`), which the Publication specification has to account for.

#### Gate resolver

The gate resolver is a separate function that:

1. Starts at the active file's parent folder and walks toward the vault root, at any depth.
2. At each folder, looks only at that folder's direct children through `metadataCache`.
3. Returns `{ type, note }` for the nearest folder holding a container note of any module class, or `null`.
4. Never throws and never reads file contents.

Operational commands compare the returned `type` to their own. The throwing resolvers remain for use after a command has already passed its gate.

A `checkCallback` can neither throw nor show a `Notice`. So the resolver reports a folder holding two container notes as a conflict result rather than throwing. The command stays visible, and running it throws the one-note error and shows the `Notice`, so the failure is explained instead of silently hiding commands. The scaffold check under Command visibility stops the plugin from creating this state; a second container note added by hand, or a folder merged in from elsewhere, still produces it.

### 7.5 Strictness

- Compiler strictness is a **floor**: the template's configuration is the minimum, and the code is held to more where that is reasonable to manage.
- The strictness configuration (`tsconfig.json` and `eslint.config.js`) is not edited; the overlay extends it. The build configuration takes the docs loader edit (§7.3).

#### Strictness floor and local overlay

The template enables `noImplicitAny`, `strictNullChecks`, `strictPropertyInitialization`, `strictFunctionTypes`, `noUnusedLocals`, and `noUnusedParameters`, but not `strict: true`. It lints at `warn` for `no-explicit-any` and `no-non-null-assertion`, has no `no-unsafe-*` rules, and has no `no-floating-promises` or `no-misused-promises`.

- The template's ESLint configuration enforces list style through `@stylistic/list-style` on TypeScript files: lists of more than two items break one per line, and interface bodies are always multi-line. No suitable lint rule for alphabetizing exists, so grouping and alphabetizing declarations, as the Code Style Guide requires, is done by hand.
- The display name "Mechanician" goes in the `brands` option of `obsidianmd/ui/sentence-case` in `eslint.config.js`.
- Flexibility outranks maximum strictness: a flag that makes the codebase hard to evolve stays out of the overlay. Optional function parameters are unaffected by the overlay. `exactOptionalPropertyTypes` is left out, because it would prevent assigning `undefined` explicitly to an optional property.

The overlay is local and leaves the template files untouched:

| Overlay | Contents |
| --- | --- |
| `tsconfig.strict.json` extending `tsconfig.json` | `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` |
| ESLint overlay | `no-explicit-any` and `no-non-null-assertion` at `error`; the `no-unsafe-assignment`, `-member-access`, `-argument`, `-return`, and `-call` rules; `no-floating-promises`; `no-misused-promises`; `no-restricted-globals` for `Buffer`, `global`, `__dirname`, `__filename`, and `require` in `src/`; `no-restricted-imports` for the import rules in §1.1 |

Consequences of the overlay:

- `noImplicitOverride` requires `override` on every `getBody`, `fieldLayout`, `fieldValue`, `postCreate`, and `onOpen` override.
- `noUnusedParameters` rejects a base `postCreate(file) {}` with an empty body. No underscore-prefixed identifiers are used anywhere. Privacy is expressed in code with `private`, `protected`, or a non-exported module member, not by naming convention. The empty hook is typed without an unused parameter, or the base implementation uses it.
- `no-misused-promises` requires every `async` call site, including `BaseModal.buildSubmitButton()` calling `onSubmit(this.result)`, to await or otherwise handle the returned promise.
- `noUncheckedIndexedAccess` applies to every indexed access, such as `this.result[resultKey][index]` in `buildNoteListSetting()`.
- `lib` is `ES2020`, so `replaceAll` and `Array.prototype.at` do not typecheck.
- `src/` contains no JavaScript files. The template's ESLint configuration lints the config files, and `tsconfig.json` includes only `**/*.ts`.
- `"types": ["node"]` lets Node globals typecheck. `process.env.*` is compile-time substitution in the template's build (`define` in `esbuild.config.js`). The ESLint overlay restricts Node globals in `src/` so a stray use fails lint.

The overlay is invoked through two scripts beside the template's own. `build` gates on `typecheck` (`tsc`) only, so the strict scripts do not block a release.

`package.json` scripts:

```json
"scripts": {
	"dev": "node esbuild.config.js",
	"typecheck": "tsc --noEmit --skipLibCheck",
	"typecheck:fast": "tsgo --noEmit --skipLibCheck",
	"typecheck:strict": "tsgo --noEmit --skipLibCheck -p tsconfig.strict.json",
	"lint": "eslint .",
	"lint:strict": "eslint -c eslint.strict.config.js",
	"test": "vitest run",
	"test:coverage": "vitest run --coverage",
	"test:ratchet": "pnpm test:coverage && node .coverage/check-coverage-ratchet.js",
	"build": "pnpm typecheck && node esbuild.config.js production",
	"version": "node version-bump.js && git add manifest.json versions.json"
}
```

### 7.6 Dependencies

The plugin depends on no other plugin and no runtime package. Validation is handwritten, and the `package.json` carries no runtime dependencies.

Generated notes reference other plugins. These are references, not dependencies: without one, the note loses that function and the plugin still works.

| Plugin | Referenced by | Without it |
| --- | --- | --- |
| Dataview (DataviewJS) | Query and dashboard blocks in generated bodies | The blocks do not render. |
| Templater | The scene template command writes `<% tp.date.now() %>` into the generated scene templates when the template engine setting is Templater (§7.10.1) | The placeholder stays literal, and the curator enters the created date manually. |
| Longform | `Manuscript` writes a `longform` configuration | The property has no effect. |
| Custom File Explorer sorting | `Story` and `Manuscript` write `sorting-spec` | The property has no effect. |
| CodeScript Toolkit | Extension scripts (§7.9). Notes generated before the plugin call `requireAsync`. | Extension scripts do not run. Those older blocks fail. New notes use the plugin API. |

### 7.7 Module schemas

A container's customizations are data, not code. A context library such as Pulp Fiction or Victorian Mayhem adds frontmatter properties and category vocabulary to the base classes; the plugin reads a schema from the container and the classes and modals adapt. One command set serves every container. This applies to any module's container, not only Library.

Schema-driven values travel in a nested object named `schemaFields` on class options and on modal results, and are rendered flat into frontmatter at write time. The typed core keys stay strictly typed; `schemaFields` is the only open-ended part.

`Works` reads `library-tag`, `works-folder-name`, and `citation-style` off the library note. A schema applies the same container-carried configuration to field and vocabulary customization, and travels with the container folder.

#### 7.7.1 Schema note

- A schema is a note at the root of the container, named `{module-name}-schema.md`, where `{module-name}` is the module instance's own name and not its type. A Pulp Fiction library's schema is `pulp-fiction-schema.md`. It is generated at scaffold time with schema blocks populated with existing fields.
- The plugin loads the first `*-schema.md` at the container root, in path order, and applies what it finds to the matching classes in that container. A note matching the pattern that holds no schema block is ignored.
- Schemas are written in YAML, inside fenced code blocks. The plugin reads only those blocks and ignores the rest of the note, so the note can carry instructions and documentation.
- Scaffolding a container creates its `*-schema.md`, pre-filled with one block per class the module ships, each listing that class' fields. The Core `Entity` classes a module extends are included once `Entity` ships. The curator edits a block to add fields where desired. The note carries instructions for the curator outside the blocks.
- Each block names its class in the fence's info string as `apparatus: <class>`, so one note can customize several classes with one block each. The plugin parses the fence line itself, so its own reading does not depend on how Obsidian renders the block. The form is provisional: if it fails in practice, it changes.
- **First wins.** The first note consumed wins, and within a note the first block for a class wins. Notes are consumed in path order, so "first" is deterministic. Duplicate schema notes and duplicate class blocks are curator error; the note's instructions say not to create them.
- **Base properties are immutable.** A customized class takes all of its base frontmatter and adds its own. A base field deleted from a block's list is ignored and the field is still written.
- **Category.** A schema can add category values to a class that declares a fixed category vocabulary. On a class with none, the added values have nothing to join.
- **Position rule.** The schema lists the field order. Any field, base fields included, can be reordered. An omitted base field keeps its base position and added fields interleave around it. Given base fields a, b, c, d and a block listing a, x, c, the written order is a, b, x, c, d.
- A block whose class does not belong to the container's module cancels the operation with a Notice. The Notice opens with "Shinji, you idiot!" and then explains why the operation was cancelled: the block's class does not belong to the container's module.
- A schema is untrusted runtime data, validated by handwritten type guards that fail loudly on a bad shape. No validation package is added; zod is reconsidered only if handwritten guards become unwieldy.
- Schemas are read asynchronously when a command runs. Command gating never reads them.
- Class validity is checked when a schema loads, so every command in the container cancels until an invalid block is fixed.
- The Obsidian API's `parseYaml` parses the block without a new dependency.

In a block's field list, a bare name is a base field or a slot (§7.7.4), and a mapping defines an added field as `{ label, control }` plus `options` or `expectedClass` where the control takes them. `control` names a `BaseModal` builder. Category additions sit under a `category` key.

Illustrative block as the curator would edit it (base fields abbreviated; `cover-artist` added by the curator):

````markdown
```apparatus: monograph
category:
  - pulp-novel
fields:
  - class
  - category
  - affiliations
  - sort-title
  - created
  - modified
  - authors
  - isbn
  - cover-artist:
      label: Cover artist
      control: note-list
  - publisher
  - context
  - tags
```
````

**Block grammar**

```ts
type ControlName =
	| 'text'
	| 'dropdown'
	| 'multi-select'
	| 'list'
	| 'list-suggest'
	| 'note-link'
	| 'note-list'
	| 'toggle';

interface SchemaFieldDefinition {
	label: string;
	control: ControlName;
	options?: string[];
	expectedClass?: string[];
}

type SchemaFieldEntry = string | { [key: string]: SchemaFieldDefinition };

interface SchemaBlock {
	category?: string[];
	fields: SchemaFieldEntry[];
}
```

| Control | `BaseModal` builder | Value type | Extra keys |
| --- | --- | --- | --- |
| `text` | `buildTextSetting` | `string` | none |
| `dropdown` | `buildDropdownSetting` | `string` | `options` required |
| `multi-select` | `buildMultiSelectSetting` | `string[]` | `options` required |
| `list` | `buildListSetting` | `string[]` | none |
| `list-suggest` | `buildListSuggestSetting` | `string[]` | none; suggestions come from the field's own key |
| `note-link` | `buildNoteLinkSetting` | `string` | `expectedClass` optional |
| `note-list` | `buildNoteListSetting` | `string[]` | `expectedClass` optional |
| `toggle` | `buildToggleSetting` | `boolean` | none |

#### 7.7.2 Schema note template

The scaffolded `*-schema.md` carries instructions outside its blocks covering:

- Only `apparatus` blocks are read; everything else in the note is ignored.
- One schema note per container and one block per class. Duplicates are ignored in favor of the first, and the curator should not create them.
- A base field cannot be removed. Deleting its line has no effect.
- How to add a field: where to place the line, and the `label` and `control` keys with the list of controls.
- How to add category values.
- A block's class must belong to the container's module, or the operation is cancelled.

#### 7.7.3 Class and modal pact

A class and its modal support schemas through the following behavior.

| Requirement | Behavior |
| --- | --- |
| Schema fields held on the instance | Class options accept `schemaFields`, and the instance holds it. |
| Frontmatter composed from the layout | A class's frontmatter is composed from `fieldLayout()` (§7.7.4), which places `schemaFields` according to the schema. |
| Modal fields rendered from the schema | A modal renders schema fields through the existing `BaseModal` builders into `schemaFields`. |
| Base field order without construction | Each class exposes its base field order without running its constructor, so a scaffold can write the schema note before any note of that class exists. |

#### 7.7.4 Field layout

Each class exposes its field order as data, without running its constructor or any resolver. The same layout serves template generation and note hydration (Existing Note Migration Worksheet §3, §7).

- `static fieldLayout()` returns an ordered list. A fixed entry is `{ key }`. A dynamic entry is `{ slot }`, a position whose keys are decided at write time.
- The slot list is closed. Two slots exist:
  - `status`, on `Scene` and `Manuscript`, resolves to `serial-status` when `stage` is `serial-draft` and to `editorial-status` otherwise.
  - `manuscript-links`, on `Story`, expands to one key per stage in the story's pipeline.
- A schema block writes a slot as its name in angle brackets, `<status>` or `<manuscript-links>`. The marker cannot collide with a property, because the Apparatus Status Taxonomy retires plain `status`. The position rule in §7.7.1 applies to a slot as it does to a base field, so a schema cannot remove one.
- The scaffolded schema note is generated from `fieldLayout()`.
- Frontmatter is composed from the layout. The class supplies the layout and a value for each key, and the engine assembles them in order, so a class's field order is defined once.

**Write-time sequence**

1. The class supplies its layout.
2. The schema loader supplies the block's order, if the container has a block for the class.
3. The two merge by the position rule in §7.7.1.
4. Slots expand from the instance's own state.
5. Values come from the instance for layout keys and from `schemaFields` for added keys, and `buildFrontmatterBlock` renders the result.

**Adding a slot.** The closed list grows by these steps:

1. Add the slot's name to the `SlotName` union.
2. Register a resolver for it, a function from a class instance to the ordered list of keys the slot expands to. The `status` resolver returns `[scene.statusFieldKey]`; the `manuscript-links` resolver returns the story's `pipeline`.
3. Put `{ slot }` at the right position in the layout of each class that uses it.
4. Add the `<n>` marker to the instructions in the scaffolded schema note.
5. Add a test that the slot expands as intended and that a schema cannot remove it.

#### 7.7.5 When a schema takes effect

A container schema note is created with its container, so it cannot be edited before the container's own scaffold writes its notes. A block therefore affects only notes created afterward.

- **Container classes.** The container note (`story`, `library`, `publication`) is written during the scaffold, so a block for its own class has no effect in the container schema. Scaffolded container schema notes omit container-class blocks. The vault-level schema (§7.7.6) reaches these notes.
- **Creative.** `story`, `manuscript`, and the story's archive note are all written by the story scaffold, so the container schema can customize only `scene`. The vault-level schema can customize all four. Scaffolded container schema notes omit every class the scaffold itself writes.
- **Scene templates.** Schema fields reach the Longform scene templates. A command generates the templates from the scene's effective layout (§7.10.1).

#### 7.7.6 Vault-level schema

A vault-level schema adds fields to a module's notes across every container in the vault, including the notes a scaffold writes. It is specified for Creative. The same mechanism can serve Library and Publication.

- **Bundle and location.** The vault-level schema note ships in the `Apparatus Docs/` bundle (§7.2). When the plugin is enabled, the bundle is copied into `ARCHIVE/` at the vault root. The curator can name the note and place it anywhere, and tells the plugin where it is through a file-suggest setting.
- **What it reaches.** It can provide properties for any class of its module. For the classes a scaffold writes (for Creative, `story`, `manuscript`, and the archive note), it is the only schema that can reach them. For a class created afterward (`scene`), both schemas can define blocks, and the merge rules below apply.
- **Scaffold copies.** The story scaffold copies the vault-level schema's properties into the new container schema note.
- **No overwrite.** The vault-level schema note is copied only when absent and is never overwritten.
- **`vault-schema-update.md`.** The plugin writes this note into `Apparatus Docs/` when a plugin update changes any class's layout. It holds the current layouts in schema-block form, so the curator can compare them with the vault-level schema and apply changes by hand.

**Merge.** The vault-level and container schemas merge whenever a schema loads, so a property added to the vault-level schema after a scaffold still reaches existing containers.

- All properties from both schemas are added, with the vault-level properties interleaved before the container properties.
- A property that is identical in both, across name, object, keys, and values, is added once.
- Where the two define the same property differently, the closest schema wins, which is the container schema, and a Notice calls out the discrepancy.
- A vault-level property absent from the container block is placed immediately after its nearest preceding field in the vault-level list that the container block contains, ahead of container-added fields that follow that field. This is the §7.7.1 position rule applied to two schemas.
- A difference in position alone is not a conflict. The container schema's position wins.
- Category additions from both schemas are combined.

### 7.8 Typing model

- The codebase is TypeScript. Classes stay classes; interfaces describe shapes (options, results, frontmatter values, gate and schema structures) and do not replace classes.
- A class and its modal are typed against one shared pact, and the compiler checks the pairing.

```ts
type FrontmatterValue =
	| string
	| number
	| boolean
	| null
	| FrontmatterValue[]
	| { [key: string]: FrontmatterValue };

interface BaseOptions {
	filename: string;
	folder?: string;
	category?: string[];
	affiliations?: string[];
	context?: string[];
	tags?: string[];
	schemaFields?: Record<string, FrontmatterValue>;
}

type ModalResult<TOptions extends BaseOptions> = Required<Omit<TOptions, 'folder'>>;

type BaseModalResult = ModalResult<BaseOptions>;

type KeysOfType<T, V> = { [K in keyof T]-?: T[K] extends V ? K : never }[keyof T];
```

- Even if no values are provided, the fields are still populated in the instantiated object.
- Each class has an options interface that extends its parent class's options interface: `WorksOptions extends BaseOptions`, and `MonographOptions extends WorksOptions`. Nothing extends a leaf's interface.
- `BaseModal<TResult>` is generic, and its constructor is `(app, { onSubmit, result })`. Builders constrain their key by value type: `buildTextSetting` accepts `KeysOfType<TResult, string>`, `buildListSetting` accepts `string[]` keys, `buildToggleSetting` accepts `boolean` keys. **[Settled]**
- A command joins the two sides with `new Leaf(app, { ...result, folder })`, so a field a modal collects and a class ignores is a compile error.
- Each modal tier exports a typed default-result factory in place of `Object.assign(this.result, {...})`. **[Settled]**
- Functions and constructors avoid positional arguments and take an options object. A constructor of the shape `(app, options)` conforms. **[Settled]**
- A builder writes `this.result[resultKey] = value` for a key it receives as a generic type. TypeScript cannot prove the value matches whichever key was passed, so each builder contains one type assertion at that write. The assertion is safe because the builder's key parameter is limited to keys whose value type matches (`KeysOfType`), which the compiler checks at every call site.
- `this.constructor.classValue` needs a typed constructor reference. TypeScript has no `abstract static`, so the requirement that every leaf declares `classValue` is enforced where classes are registered, through a static-side type (`classValue`, `categoryOptions()`, `resolveFolder()`, constructor signature).
- `BaseClass` and `Works` are `abstract`.
- Obsidian types frontmatter as `any`: `FrontMatterCache` is `{ [key: string]: any }`, and `processFrontMatter` hands its callback an `any`. All frontmatter reads go through one narrowing function at the boundary.
- Catch variables are narrowed with `instanceof Error` before use.

### 7.9 Plugin API

The API is the extension point, and it is built to be robust. It exposes enough of the system that a script can extend a class and instantiate the result. For example, a script extends `Monograph` into a Pulp Fiction monograph class and creates notes with it. The API also serves querying and normal use: generated DataviewJS and the plugin's own commands.

Mechanician does not load code from outside itself. Loading code from vault files would need `eval`-style loading, which the template's lint forbids (`no-eval`, `no-implied-eval`). CodeScript Toolkit loads and runs extension scripts, which register their classes through the API. The engine validates a class at registration and calls its members when it creates a note. The schema mechanism (§7.7) covers extra frontmatter properties and vocabulary. **[Settled]**

**Versioning.** The API is versioned by namespace from the first release: `app.plugins.plugins['mechanician'].api.v1`. Within a version, changes are additive only. A breaking change ships as a new namespace, `api.v2`, while `api.v1` stays served, so nothing written against an older version breaks. Generated notes and extension scripts call `api.v1`. Every function a generated note calls, and every exported class and hook, is part of the pact of the version that serves it. A note created today stays in the vault, so a change that removes or alters a function a generated note calls is a breaking change and ships as a new version.

**Namespaces.** Each version serves, typed with `obsidian-typings`: **[Settled]**

| Namespace | Contents |
| --- | --- |
| `core` | `BaseClass`, `BaseModal`, `Archive`, `Image`, `ImageModal`, the controls, the frontmatter helpers, the resolvers, and `reportError` |
| `engine` | `createNote` and `runAccession` |
| `registry` | `register`, `has`, and `list` |
| `containers` | The gate resolver |
| `schema` | Schema loading and merging (§7.7.1, §7.7.6) |
| `layout` | The field layout types and ordering (§7.7.4) |
| `creative` | `Story`, `Scene`, `Manuscript`, `StoryArchive`, their modals, `getStagePipeline`, and `getStoryStages`. `getStoryStages` is the only function any generated note calls. `getStageIndex` and `getPriorStage` stay internal. |
| `library` | Added when Library ships |

**Subclass pact.** The hooks an extending script relies on are part of the pact:

- `static classValue`, `static categoryOptions()`, `static fieldLayout()`, and `static resolveFolder()`.
- A per-key value hook, `fieldValue(key)`, which the engine calls for each key in the layout (§7.7.4). A subclass overrides `fieldLayout()` to add keys and `fieldValue(key)` to supply their values, calling `super` for the rest.
- `getBody()` and the section hooks beneath it, and `postCreate()`.
- A custom modal extends `BaseModal` and calls its builders. There is no separate modal package: the Pact declares `BaseModalInstance`. Each field builder takes the container element and one options object, so an option can be added without breaking a custom modal.
- A subclass keeps its parent's `classValue`, so schema blocks and Dataview queries that key off `class` continue to apply. A monograph is a monograph in any library, and the library tag provides the differentiation.
- A script that instantiates a class loads the schema first, through `api.v1.schema`, and passes the resolved schema in the options, as the plugin's own commands do.

Generated `Story` and `StoryArchive` bodies call `api.v1.creative.getStoryStages`, which reads a story's stages from its manuscript links. This covers three `Story` dashboard blocks and `StoryArchive`'s `sceneIntegrityScript` and `snapshotExistenceScript`. A stage added by `creative-create-manuscript` reaches every query. The command also rebuilds the marked stage-dependent regions of the story dashboard.

### 7.10 Commands

- Command ids follow the `<module>-create-<class>` naming convention.
- Each command is a thin entrypoint: gate, open modal, resolve folder, instantiate, `create()`, open the file.
- Visibility logic lives in each command's `checkCallback`, using the gate resolver in §7.4.
- Any module's `register(plugin)` can add commands from the module's own folder; no central command directory exists.

#### 7.10.1 Scene template command

Schema fields reach the Longform scene templates. The story scaffold does not create templates. A command generates them after the curator has filled out the schema, for use with Templater or the core Templates plugin. A curator can skip templates entirely and use `creative-create-scene`.

- The command is `creative-create-scene-templates`, an operational command visible inside a story container.
- The placeholder for the created date follows a template-engine setting: Templater (`<% tp.date.now() %>`, the default) or the core Templates plugin (`{{date:YYYY-MM-DD}}`).
- The command performs the `titleAbbv` check.
- A scene-template-folder setting chooses where templates are written, as `<titleAbbv>-<suffix>.md`. With none set, they go to the story folder's root. Core templates requires a folder, since that plugin reads one location. It is optional for Templater.
- A template already there without the story's tag makes the command throw.
- Each template holds frontmatter from the scene's effective layout with blank values, `tags` holding the story tag, and the created-date placeholder, followed by the scene body.
- When a template is generated, the command writes its path into the Longform `sceneTemplate` of the matching stage's manuscript, replacing only a blank value or an earlier generated path. Until a template is generated, `sceneTemplate` stays blank.
- Existing templates are not overwritten. To regenerate a template, the curator deletes the existing one.

### 7.11 Error reporting

Class, control, and helper code throws. A failure is reported exactly once: a modal reports a failed submission, and the command's handler reports every other failure and does not rethrow. There is no `Log` object and no log levels.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `reportError(context, error)` | function | Called by each error boundary. Calls `console.error('Mechanician: <context>', error)` and shows one `Notice` prefixed `Mechanician:`. | The prefix and the exactly-once rule live in one place. |

- Errors thrown by class, modal, control, and helper code carry messages written for the user, because the Notice shows them.
- Non-fatal conditions (a schema conflict, §7.7.6) show a Notice, with `console.warn` when the detail helps.
- Success needs no Notice. A command opens the note it created.
- No catch is silent. A catch reports through the boundary, or logs with `console.error` and degrades to a safe default.
- `BaseClass.create()`, `validateExpectedClass`, and `appendToFrontmatterArray` only throw. None of them logs.
- `BaseModal.buildSubmitButton()` awaits the submit callback, which throws rather than catching. The modal closes on success. On a failure before the note is written it stays open with the entered values. On a failure after the write, which the engine marks, it closes. **[Settled]**

## Appendix: Specification Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-31 | Container notes require `container: true`, and nesting is unrestricted (§7.4). Added the folder menu, and a note name and title to the story scaffold. |
| 2026-12-27 | Added the scene-template-folder setting and setting descriptions (§7.10.1). |
| 2026-12-26 | Made the story commands rebuildable (§7.4): repair, stage limits, renaming `final`, and no serial conversion. |
| 2026-12-26 | Made `creative-create-scene` container-free. Added `creative-create-manuscript`. Generated notes read stages through `getStoryStages`, and lineage tables follow the story's stages. |
| 2026-12-25 | Added the **[Settled]** marker and applied it to settled decisions (§1). Recorded the retirement of `.codex` (§1), the TypeScript version, typechecks, and Pact build (§1.2), where the orthodox-class check is made (§3.1), the build order (§7.2), and the positional-argument rule (§7.8). Note pickers list notes by path (§2.4). |
| 2026-12-24 | Removed the container argument from `categoryOptions()`. Settled the instance member list from the code. Replaced references to `getFrontmatterFields()` with the field layout. Added the `BaseClass` specification rewrite to §6.1. Added `findIdentityAffiliation()` to §2.2. Settled that custom modals extend `BaseModal`, with no separate modal package, and that field builders take an options object. Added `engine/registry/` to §1.2. Added the `engine` and `registry` namespaces to §7.9. This document takes precedence over the Code Style Guide (§1). The API registers and creates only classes extending an orthodox class (§3.1). Added `BaseModalResult` and the `BaseModal` constructor options (§7.8). Removed `appendToFrontmatterArray`, which is not ported (§7.11). |
| 2026-12-23 | `Entity` ships with Core in the first release. Added the handling of links that name no note (§2.4). A modal stays open after a failure that wrote nothing (§7.11). Accession fields are filled by note pickers (§2.4). Rules naming unknown fields are rejected, and a failed push no longer stops note creation (§2.4). |
| 2026-12-22 | Added `cardinality` to `AccessionRule` (§2.4) and to the rule tables (§5.2, §5.3). Added `onConflict` to `AccessionRule` (§2.4) and the ownership claim rule (§5.3). |
| 2026-12-21 | Renumbered Engine, Accession rulebook, and Bestiary to §3–§5 and corrected the cross-references to them. The Pact declares every orthodox class the API serves. The engine applies Accession before `postCreate()`. Scripts register heterodox classes through the API, and the plugin loads no outside code. Added frontmatter writing (§3.5). Pointed Accession references at the rewritten [[Accession Specification]] and removed the two open items it settles. |
| 2026-12-14 | Added the Accession rulebook (§5.5) and its `rulebook` row in the §1.1 layer table. Added `id` to `AccessionRule` (§2.4) and removed "Rule identification" from §6.1. `accessionRules()` now has an empty default on `BaseClass` (§2.2). Added §6.1 items for the rulebook's placement and naming, its membership, and removing an inherited rule. Renamed "contract" to "pact" throughout, and the `packages/pact` workspace entry no longer shows a `v1/` directory. Moved the module schemas, typing model, plugin API and versioning, commands, and error reporting of the earlier Mechanician Spec into §7.7–§7.11, and removed every reference to that document. |
| 2026-11-25 | Initial spec.|