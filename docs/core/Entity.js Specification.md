---
class: archive
category:
  - specification
affiliations:
created: 2026-08-31
modified: 2026-12-29
context:
  - "[[Mechanician SPEC]]"
  - "[[Apparatus Module Taxonomy]]"
  - "[[Apparatus Status Taxonomy]]"
  - "[[Apparatus Affiliations Taxonomy]]"
  - "[[Accession Specification]]"
tags:
---

Spec for `Entity`, `Constituent`, and the seven Core leaves: `Person`, `Organization`, `BeliefSystem`, `Place`, `Artifact`, `Event`, and `Timeline`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- An Entity is a referenceable thing that other notes point to, as distinct from a citable Work.
- `Entity` extends `BaseClass`. `Constituent` extends `Entity` and serves the three leaves that can belong to another entity, or have one belonging to them: `Person`, `Organization`, and `BeliefSystem`. The other four leaves extend `Entity`.
- `Entity` and `Constituent` are `abstract`, have no `class` value, and have no command.
- All files are in `apps/mechanician/bestiary/core/`: classes and modals in `assets/`, one class per file, and commands at the module root.
- All nine classes are orthodox. The runtime supplies them to the registry, and it registers the seven leaves.
- Module extensions of these classes belong to their own specifications.

| Leaf | `class` | Class file | Modal file |
| --- | --- | --- | --- |
| `Person` | `person` | `Person.ts` | `PersonModal.ts` |
| `Organization` | `organization` | `Organization.ts` | `OrganizationModal.ts` |
| `BeliefSystem` | `belief-system` | `BeliefSystem.ts` | `BeliefSystemModal.ts` |
| `Place` | `place` | `Place.ts` | `PlaceModal.ts` |
| `Artifact` | `artifact` | `Artifact.ts` | `ArtifactModal.ts` |
| `Event` | `event` | `Event.ts` | `EventModal.ts` |
| `Timeline` | `timeline` | `Timeline.ts` | `TimelineModal.ts` |

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `constructor(app, options)` | instance | Takes options extending the parent tier's options interface. | — |
| `classValue` | static | The leaf's `class` value. | — |
| `resolveFolder(app)` | hook | Inherited from `BaseClass`: the active file's parent folder. | — |

## 2. Frontmatter Fields
---

`BaseClass` supplies `class`, `category`, `affiliations`, `created`, `modified`, `context`, and `tags`.

**`Entity`**

| Field | Type | Handling |
| --- | --- | --- |
| `aliases` | list | Obsidian native property. Not resolved. |
| `source` | links | Lenient: an unresolvable link is kept as written. A module extension sets its own strictness. |
| `related` | links | Lenient. |

`context` is written as entered.

**`Constituent`** supplies these keys and their values. It adds none of them to its layout; each leaf places the ones it uses (§7).

| Field | Type | Entered by the curator | Filled by Accession from |
| --- | --- | --- | --- |
| `part-of` | links | Yes. Strict. | — |
| `membership` | links | No | `part-of` |
| `founder` | links | On `Organization` and `BeliefSystem`. Lenient. | — |
| `founded` | links | No | `founder` |
| `possessions` | links | On `Person` and `Organization`. Lenient. | `Artifact.possessor` |
| `events` | links | No | `Event.participants` |

**Leaf fields**

| Leaf | Field | Type | Values and handling |
| --- | --- | --- | --- |
| `Person` | `alignment-ethics` | text | `lawful`, `neutral`, `chaotic` |
| `Person` | `alignment-morality` | text | `good`, `neutral`, `evil` |
| `Person` | `role`, `occupation`, `significance` | text | Free text. |
| `Person` | `allies`, `rivals` | links | `person` notes. Lenient. |
| `BeliefSystem` | `date-start`, `date-end` | date | Optional. No `date-end` means a single point. |
| `BeliefSystem` | `region` | link or text | A `place` note or free text. A bracketed value must resolve. |
| `Artifact` | `origin` | link or text | A `person`, `place`, or `organization` note, or free text. A bracketed value must resolve. |
| `Artifact` | `condition` | text | `intact`, `damaged`, `lost`, `destroyed`, `unknown`, `hidden` |
| `Artifact` | `possessor` | link | One `person` or `organization`. Lenient. |
| `Artifact` | `former-possessors` | links | No modal control. Filled by the ownership claim (§6). |
| `Event` | `date-start`, `date-end` | date | Optional. No `date-end` means a single day. |
| `Event` | `timeline` | link | One `timeline` note. Lenient. |
| `Event` | `places` | links | `place` notes. Lenient. |
| `Event` | `participants` | links | `person` and `organization` notes. Lenient. |
| `Timeline` | `date-start`, `date-end` | date | The timeline's overall span. |
| `Timeline` | `events` | links | Filled by Accession from `Event.timeline`. |

- A link field that a rule reads is handled as [[Mechanician SPEC]] §2.4 states: a strict failure writes no note, and a lenient failure drops the link and raises a Notice.
- A link field no rule reads keeps an unresolvable link as written, except `region` and `origin`.
- `BeliefSystem.region` and `Artifact.origin` are checked with `assertLinkResolves()` in the constructor, so every creation path checks them. Free text and a resolving link are kept as entered, and a link naming no note writes nothing.
- Dates are `YYYY-MM-DD` strings, Gregorian only, with no time of day.
- A `Person` is named last name, first name. There are no split name fields.
- `Place` containment and a `Timeline`'s subject are recorded in `related`.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `assertLinkResolves(app, sourcePath, value)` | function | In `apps/mechanician/engine/resolution/`. Throws when a value that starts with `[[` and ends with `]]` does not resolve. Any other value passes. | No Accession rule reads `region` or `origin`, so the engine's planning does not check them. |
| `fieldLayout()` | hook | Returns the frontmatter order (§7). | — |
| `fieldValue(key)` | hook | Returns the value of each key its tier adds, and calls `super` for the rest. | — |
| `leafFields()` | hook | Static. The layout keys between `modified` and `source`. | `Entity.fieldLayout()` holds the shared order in one place. |

## 3. Category Vocabulary
---

`category` is a list on every leaf. See [[Apparatus Module Taxonomy]].

| Leaf | Structure | Values |
| --- | --- | --- |
| `Person` | Pick one, optional | `real`, `fictional` |
| `Organization` | Stackable | `family`, `faction`, `political-party`, `guild`, and any a schema adds |
| `BeliefSystem` | Domain: pick one, required | `political`, `religious` |
| `BeliefSystem` | Political sub-axis: pick one, only when `political` | `first-party`, `third-party`, `independent` |
| `BeliefSystem` | Religious sub-axis: pick one, only when `religious` | `mainstream`, `denomination`, `cult`, `individual` |
| `BeliefSystem` | Ethical leaning, stackable | `benevolent`, `benevolent-neutral`, `neutral`, `neutral-malevolent`, `malevolent` |
| `Place` | Pick one, optional | `region`, `settlement`, `landmark`, `structure` |
| `Artifact` | Nature, stackable | `mundane`, `technological`, `supernatural` |
| `Artifact` | Function, stackable | `weapon`, `relic`, `document`, `tool` |
| `Artifact` | Temperament: pick one, optional | `cursed`, `blessed`, `neutral` |
| `Event` | Scale, stackable | `personal`, `local`, `regional`, `world-historic` |
| `Event` | Nature, stackable | `war`, `disaster`, `political`, `discovery`, `ritual` |
| `Timeline` | None | Written empty. |

`categoryOptions()` returns the table above as groups ([[Mechanician SPEC]] §2.2): each row is one group, pick-one rows set `pickOne`, and each `BeliefSystem` sub-axis sets `requires` to its domain. `Timeline` returns an empty list.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `categoryOptions()` | hook | The leaf's vocabulary groups. | — |

## 4. Status Field
---

None. No Entity has a status lifecycle.

## 5. Body Content
---

`getBody()` joins five sections with a blank line, in this order, and drops empty ones. Leaves override sections, not the composition.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `getBody()` | hook | Composes the five sections. | — |
| `getBodyIntroduction()` | hook | `## Summary` with a blank prose area. | — |
| `getBodyDashboard()` | hook | `source`, `related`, and `affiliations` tables. | It queries only fields every leaf has. |
| `getBodyHistory()` | hook | A blank section for backstory or provenance. | — |
| `getBodyAccessory()` | hook | Leaf tables. Empty by default. | — |
| `getBodyFreeform()` | hook | `## notes` with a blank prose area. | — |

The `affiliations` table lists other notes sharing any of this note's `affiliations` values, without repeating the note's own, sorted by [[Apparatus Affiliations Taxonomy]] prefix.

<!-- This may change. class and category will likely be stripped from the columns -->

The `affiliations` table leaves this note out of its rows and sorts by the shared value, alphabetically.

Every table is a Dataview query written one clause entry to a line, and shows as many columns as its rows can usefully fill:

```
TABLE without ID
    file.link AS Title,
    <field> AS <Label>,
    <field> AS <Label>
WHERE
    <condition>
SORT
    <key> ASC
```

| Table | Columns after `Title` | Sort |
| --- | --- | --- |
| Source, Related | `class`, `category`, `aliases`, `affiliations` | `class`, name |
| Affiliations | `class`, `category`, shared values | shared values, name |
| Allies, Rivals | `category`, `role`, `occupation`, `significance`, `alignment-ethics`, `alignment-morality`, `part-of` | name |
| Possessions | `category`, `condition`, `origin`, `possessor`, `former-possessors` | `category`, name |
| Founded | `class`, `category`, `founder`, `membership`, `part-of` | `class`, name |
| Membership | `class`, `category`, `role`, `occupation`, `significance`, `part-of` | `class`, name |
| Events | `date-start`, `date-end`, `category`, `places`, `participants` | `date-start`, name |

Both tables of a pair share one shape. The two kinds of table are:

- **Table A** lists the notes in this note's own field: `WHERE contains(this.<field>, file.link)`.
- **Table B** lists the notes whose field links here: `WHERE contains(<field>, this.file.link)`.

`source`, `related`, `allies`, and `rivals` use Table B. A field listed with both tables below gets Table A for its own contents and Table B on the counterpart field, so a missed push shows as a difference.

<!-- ENd potential change section -->

The section headings are `## Summary`, `## Dashboard`, `## History`, and `## notes`. `Dashboard` heads its tables `### Source`, `### Related`, and `### Affiliations`. Each leaf table has a `##` heading, such as `## Possessions` and `## Possessions (from possessor)`. `BeliefSystem` opens its tables with `## Doctrine`.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `affiliationsTable()` | function | The `affiliations` table. In `jigs/entity-tables.ts`. | — |
| `foundedTables()` | function | The `founded` pair. | — |
| `linkingTable({ columns, field, sort })` | function | Table B for a field. | — |
| `membershipTables()` | function | The `membership` pair. | — |
| `pairedTables({ columns, counterpart, field, sort })` | function | Headed Table A and Table B. | One shape for both makes a missed push show as a difference in rows. |
| `possessionTables()` | function | The `possessions` pair. | — |
| `clause(lines)` | internal | Indents and comma-separates a clause's entries. | — |
| `query({ columns, sort, where })` | internal | Writes a `dataview` block. | — |

| Leaf | `getBodyAccessory()` | Counterpart for Table B |
| --- | --- | --- |
| `Person` | B for `allies` and `rivals`; A and B for `possessions` and `founded` | `possessor`, `founder` |
| `Organization` | A and B for `membership`, `founded`, and `possessions` | `part-of`, `founder`, `possessor` |
| `BeliefSystem` | Doctrine prose; A and B for `membership` and `founded` | `part-of`, `founder` |
| `Timeline` | A and B for `events` | `timeline` |
| `Place`, `Artifact`, `Event` | Not overridden | — |

## 6. Accession
---

Each class declares rules through `accessionRules()`, built with the `link` and `claim` builders of the rulebook (`apps/mechanician/rulebook/`). The engine applies them. [[Mechanician SPEC]] §4.2 is the source for the rules.

| Declared by | Builder | `from` | Target field | Target class | Strict |
| --- | --- | --- | --- | --- | --- |
| `Constituent` | `link` | `part-of` | `membership` | `organization`, `belief-system` | Yes |
| `Person` | `link` | `allies` | `allies` | `person` | No |
| `Person` | `link` | `rivals` | `rivals` | `person` | No |
| `Event` | `link` | `participants` | `events` | `person`, `organization` | No |
| `Event` | `link` | `timeline` | `events` | `timeline` | No |
| `Artifact` | `link` | `possessor` | `possessions` | `person`, `organization` | No |
| `Organization`, `BeliefSystem` | `link` | `founder` | `founded` | `person`, `organization`, `belief-system` | No |
| `Person`, `Organization` | `claim` | `possessions` | `possessor` | `artifact` | No |

A class adds its rules to those of `super.accessionRules()`. Every rule pushes a link to the new note. The `claim` rule is the ownership claim: it has cardinality `'one'`, removes the artifact from the previous holder's `possessions`, and records that holder in `former-possessors`. All others have cardinality `'many'`. Rule ids follow [[Mechanician SPEC]] §2.4.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `accessionRules()` | hook | The class's rules, including its parent's. | — |

## 7. Modal
---

`EntityModal` extends `BaseModal`. `ConstituentModal` extends `EntityModal`. Each leaf modal extends one of the two.

**Order.** Every leaf writes `class`, `category`, `affiliations`, `aliases`, `created`, `modified`, its leaf fields, `source`, `related`, `context`, `tags`. The modal renders `Filename`, then the same order, then any schema fields, and ends with the Create button. It does not call `super.onOpen()`. `class`, `created`, and `modified` have no control.

| Leaf | Leaf fields, in order |
| --- | --- |
| `Person` | `alignment-ethics`, `alignment-morality`, `role`, `occupation`, `significance`, `part-of`, `allies`, `rivals`, `founded`, `possessions`, `events` |
| `Organization` | `membership`, `part-of`, `founder`, `founded`, `possessions`, `events` |
| `BeliefSystem` | `date-start`, `date-end`, `region`, `membership`, `part-of`, `founder`, `founded` |
| `Place` | None |
| `Artifact` | `origin`, `condition`, `possessor`, `former-possessors` |
| `Event` | `date-start`, `date-end`, `timeline`, `places`, `participants` |
| `Timeline` | `date-start`, `date-end`, `events` |

**Controls**

| Fields | Builder |
| --- | --- |
| `role`, `occupation`, `significance` | `buildTextSetting` |
| `alignment-ethics`, `alignment-morality`, `condition` | `buildDropdownSetting` |
| `region`, `origin`, `timeline`, `possessor` | `buildNoteLinkSetting` |
| `allies`, `rivals`, `participants`, `places`, `possessions`, `source`, `related` | `buildNoteListSetting` |
| `part-of`, `founder` | The `ConstituentModal` builders |
| `date-start`, `date-end` | `buildDateSetting` |
| `aliases` | `buildListSetting` |
| `affiliations`, `tags` | `buildListSuggestSetting` |
| `context` | `buildContextSetting` |

Pickers are filtered to the classes in §2. `source` and `related` are unrestricted.

**Category control.** Every leaf modal uses `buildCategorySetting`, passing its own class. `Timeline` renders nothing.

**Required of `BaseModal`**

- `buildDateSetting`: a native date picker storing `YYYY-MM-DD`, or an empty string.
- `buildCategorySetting`: the category selector of [[Mechanician SPEC]] §2.2.
- `buildListSuggestSetting` and `buildCategorySetting`: accept `expectedClass` and pass it to `ValueSuggest`.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `onOpen()` | hook | Renders the fields in frontmatter order. | — |
| `objectClass` | hook | The leaf class whose vocabulary the category field reads. | `EntityModal` renders the field and each leaf supplies the class. |
| `leafFieldsOverride(containerEl)` | hook | Renders the leaf fields. | — |
| `buildSourceSetting(containerEl)` | instance | The `source` picker. | — |
| `buildRelatedSetting(containerEl)` | instance | The `related` picker. | — |
| `buildPartOfSetting(containerEl)` | instance | The `part-of` picker, limited to `organization` and `belief-system`. | — |
| `buildFounderSetting(containerEl)` | instance | The `founder` picker, limited to `person`, `organization`, and `belief-system`. | — |
| `buildDateSetting(containerEl, { label, resultKey })` | instance | Member of `BaseModal`. | — |
| `listKey(key)` | instance | Types a key as a list key of the modal's result. | A generic result type cannot prove the key. |
| `entityModalResult()` | function | Default result of the `Entity` tier. | — |
| `constituentModalResult()` | function | Default result of the `Constituent` tier. | — |

## 8. Command
---

Each leaf has a command, `core-create-<class>`, in `create-<class>.ts`, named `Create <class>` in sentence case (`Create belief system`). The commands are container-free. Each resolves the folder, loads its schema block, opens its modal, creates the note, and opens it. Inside a story the story's schema applies over the vault schema; elsewhere the vault schema applies alone.

The only required field is the `BeliefSystem` domain. Its command throws when the domain is empty.

| Member | Kind | Purpose | Rationale |
| --- | --- | --- | --- |
| `buildInvokeCommand(app, settings)` | function | Builds a leaf's command. | — |
| `buildEntityCommand(definition)` | function | The command body the leaves share. In `jigs/entity-command.ts`. | — |
| `openEntityModal(definition)` | internal | Loads the schema block and opens the modal. | — |
| `assertDomain(category)` | internal | In `create-belief-system.ts`. Throws without a domain. | — |
| `entitySchemaBlocks(schema)` | function | The leaf blocks of a story's schema note. In `jigs/entity-schema.ts`. | — |

## 9. Open Items
---


## Appendix: Member Index
---

| Member | Kind | Section |
| --- | --- | --- |
| `accessionRules` | hook | §6 |
| `affiliationsTable` | function | §5 |
| `assertDomain` | internal | §8 |
| `assertLinkResolves` | function | §2 |
| `buildDateSetting` | instance | §7 |
| `buildEntityCommand` | function | §8 |
| `clause` | internal | §5 |
| `buildFounderSetting` | instance | §7 |
| `buildInvokeCommand` | function | §8 |
| `buildPartOfSetting` | instance | §7 |
| `buildRelatedSetting` | instance | §7 |
| `buildSourceSetting` | instance | §7 |
| `categoryOptions` | hook | §3 |
| `classValue` | static | §1 |
| `constituentModalResult` | function | §7 |
| `constructor` | instance | §1 |
| `entityModalResult` | function | §7 |
| `entitySchemaBlocks` | function | §8 |
| `fieldLayout` | hook | §2 |
| `fieldValue` | hook | §2 |
| `foundedTables` | function | §5 |
| `getBody` | hook | §5 |
| `getBodyAccessory` | hook | §5 |
| `getBodyDashboard` | hook | §5 |
| `getBodyFreeform` | hook | §5 |
| `getBodyHistory` | hook | §5 |
| `getBodyIntroduction` | hook | §5 |
| `leafFields` | hook | §2 |
| `leafFieldsOverride` | hook | §7 |
| `linkingTable` | function | §5 |
| `listKey` | instance | §7 |
| `objectClass` | hook | §7 |
| `membershipTables` | function | §5 |
| `onOpen` | hook | §7 |
| `openEntityModal` | internal | §8 |
| `pairedTables` | function | §5 |
| `possessionTables` | function | §5 |
| `query` | internal | §5 |
| `resolveFolder` | hook | §1 |

## Appendix: Specification Change Log
---

| Date | Change |
| --- | --- |
| 2026-12-29 | Aligned with the built classes: `Organization` has a listed vocabulary, `BeliefSystem` sub-axes are pick-one, body columns and headings are set, commands load schemas, and `region` and `origin` are checked in the constructor. |
| 2026-12-29 | Rules are declared with the rulebook's builders, with `part-of` on `Constituent` (§6). Corrected the ownership claim's section reference (§2). Added `assertLinkResolves()` for `region` and `origin` (§2). |
| 2026-12-28 | Ported to Mechanician from the `.codex` specification. |