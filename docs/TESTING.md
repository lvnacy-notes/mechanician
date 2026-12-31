# Testing

This project applies the [LVNACY Testing Philosophy](./LVNACY%20Testing%20Philosophy.md). Where this file is silent, that document decides.

## Load-bearing behaviors

| Behavior | Status |
| --- | --- |
| Persisted settings are normalized: missing, malformed, legacy and unknown fields never reach the plugin | Covered by `settings/normalizeSettings.test.ts` |
| Stopping the runtime saves the settings and releases everything it started | Covered by `runtime.test.ts` (settings save); extend as the runtime starts listeners and timers |
| Frontmatter is written as YAML that reads back unchanged, and a `#` is refused | Covered by `engine/frontmatter/build-frontmatter-block.test.ts` |
| Creating a note never overwrites a file, and writes nothing when it cannot be planned | Covered by `engine/pipeline/create-note.test.ts` |
| Accession never replaces or repeats a link unless a rule declares it, and never pushes into the wrong class | Covered by `engine/accession/plan.test.ts`, `engine/accession/apply.test.ts`, `engine/frontmatter/merge-link.test.ts` |
| Each rule builder sets the cardinality, values and conflict behavior of its rule | Covered by `rulebook/rulebook.test.ts` |
| Building or patching a rule changes no list its caller holds | Covered by `rulebook/rulebook.test.ts` |
| A value holding free text or a link is refused when the link names no note | Covered by `engine/resolution/assert-link-resolves.test.ts` |
| A date field stores a `YYYY-MM-DD` day or nothing | Covered by `bestiary/core/assets/BaseModal.test.ts` |
| A transfer releases the former holder and keeps the history | Covered by `test/accession.test.ts` |
| A failed push is reported, and an error after the write is marked as such | Covered by `engine/pipeline/create-note.test.ts`, `engine/pipeline/run-accession.test.ts` |
| Only a class satisfying the contract is registered or created, and a `class` value is claimed once | Covered by `engine/registry`, `api/v1/index.test.ts` |
| A schema adds fields in order and never drops a base field | Covered by `test/creative.test.ts` |
| Generating scene templates never overwrites one | Covered by `test/story-commands.test.ts` |
| Rebuilding a story keeps prose outside markers and a second run changes nothing | Covered by `test/story-commands.test.ts` |
| Naming a new `final` renames the old stage and its scenes | Covered by `test/story-commands.test.ts` |
| A class's rules push only into fields their target classes carry | Covered for `Entity` by `test/entity.test.ts` |
| A vault schema block for another module does not cancel a command | Covered by `engine/schema/load-schema.test.ts` |
| A story schema applies over the vault schema for `Entity` notes | Covered by `bestiary/core/jigs/entity-command.test.ts` |
| A belief system without a domain writes nothing | Covered by `bestiary/core/create-belief-system.test.ts` |
| Each citation style renders its fields in its own order and punctuation | Covered by `bestiary/library/citation/formatters.test.ts` |

Add a row for each behavior that is silent-and-wrong, destructive, fatal to the host, cumulative, or outside our control.

## Project-specific trust boundaries

None yet.

## Deviations from the philosophy

None.

## Layout

Unit tests are co-located (`thing.ts`, `thing.test.ts`). Integration tests go directly in `apps/mechanician/test/`. The shared fakes are in `test/fakes.ts`; they build on the in-memory vault of `obsidian-test-mocks`.

## Permanent exclusions

- Host application and dependency internals.
- CSS and visual output.
- Trivial wrappers.

## Known gaps

| Gap | Reason |
| --- | --- |
| Obsidian's real metadata cache timing and `processFrontMatter` | The tests run against `obsidian-test-mocks`. Checked in a live vault. |
| `BaseClass` creation and layout, the `BaseModal` field builders other than category and date, `ImageModal` | Core tests were brought into line but not extended. |
| Library rules pushing only into fields their targets carry | Pending the Library classes. |
| The `Entity` body queries returning the right rows | Dataview runs only in a live vault. |
| The input suggest controls and `validateExpectedClass` | No tests yet. |
| The `core-create-image` command | No tests yet. |
| Creative modals and commands, command visibility, schema merging and the wrong-module block, the rendered settings tab, generated DataviewJS | No tests yet. |

## Open implementation items

None.