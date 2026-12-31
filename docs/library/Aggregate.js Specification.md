---
class: archive
category:
  - specification
affiliations:
created: 2026-08-28
modified: 2026-12-30
object: Aggregate.ts
modal: AggregateModal.ts
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[Apparatus Status Taxonomy]]"
  - "[[Accession Specification]]"
  - "[[Collection.js Specification]]"
  - "[[Periodical.js Specification]]"
tags:
---
Spec for `Aggregate`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- Abstract, extends `BaseClass` directly.
- Location: `apps/mechanician/bestiary/library/assets/Aggregate.ts`.
- Shared tier for `Collection` and `Periodical`. Class hierarchy: [[Library Module]] §2.
- Declares no `classValue`, `categoryOptions()` override, Accession rules, or body.
- Added to the registry as an orthodox class.
- `resolveFolder(app)`: the `collections/` folder of the enclosing library. Throws outside a library.
- Computes no citation.

## 2. Frontmatter Fields
---

| Field | Type | Notes |
| ----- | ---- | ----- |
| `catalog-status` | string | Controlled vocabulary (§3). |
| `authors` | wikilink array | Filled only by Accession. Starts empty. |
| `editors` | wikilink array | Picked in the modal. |
| `publisher` | string | Free text. |
| `place-of-publication` | string | Free text. |
| `genres` | string array | Free text with suggestions. |

`Aggregate.fieldLayout()` returns the `BaseClass` keys and these six. Each subclass returns its own order, which must contain all of them. `Aggregate.fieldValue(key)` supplies the six and calls `super` for the rest.

## 3. Status Field
---

`catalog-status`: `raw`, `active`, `processed`, `archived`, `placeholder`, `shelved`. See [[Apparatus Status Taxonomy]].

## 4. Body Content
---

None. Each subclass implements `getBody()`.

## 5. Modal
---

Location: `apps/mechanician/bestiary/library/assets/AggregateModal.ts`, extending `BaseModal`. Each subclass modal extends it and calls its builders in its own order.

- `buildCatalogStatusSetting(containerEl)`: dropdown.
- `buildEditorsSetting(containerEl)`: note-list picker, `expectedClass: ['author']`, restricted to the library.
- `buildPublisherFields(containerEl)`: publisher and place of publication.
- `buildGenresSetting(containerEl)`: list with suggestions.

No builder for `authors`.

## 6. Command
---

None. Each subclass has its own command.

## 7. Open Items
---

No open items at this time.

## 8. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. |
| 2026-08-28 | Initial spec. |
