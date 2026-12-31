---
class: archive
category:
  - specification
affiliations:
created: 2026-08-25
modified: 2026-12-30
object: Definition.ts
modal: DefinitionModal.ts
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[Glossary.js Specification]]"
  - "[[Works.js Specification]]"
tags:
---
Spec for `Definition`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- Extends `BaseClass` directly. Computes no citation.
- Location: `apps/mechanician/bestiary/library/assets/Definition.ts`.
- One glossary term, scoped to a library. It does not cover people, places, organizations, or events.
- `categoryOptions()`: `terminology`, `concept`, `movement`, `technique`, `genre`.
- `resolveFolder(app)`: the `glossary/` folder of the enclosing library.

## 2. Frontmatter Fields
---

| Field | Type | Notes |
| ----- | ---- | ----- |
| `sort-title` | string | Derived from the filename by stripping a leading "a", "an", or "the". |
| `aliases` | string array | Obsidian's own property. |
| `short-definition` | string | Brief. No enforced length. |
| `reference-work` | wikilink array | Picked. Any Works leaf. |
| `related` | wikilink array | Picked. Other `definition` notes. |

Layout: `class`, `category`, `affiliations`, `sort-title`, `aliases`, `created`, `modified`, `short-definition`, `reference-work`, `related`, `context`, `tags`.

## 3. Status Field
---

None.

## 4. Body Content
---

A `## definition` section.

## 5. Relational Fields
---

`reference-work`, `related`, and `context` are stored as picked. The constructor resolves nothing, and `Definition` declares no Accession rules.

## 6. Modal
---

Location: `apps/mechanician/bestiary/library/assets/DefinitionModal.ts`, extending `BaseModal`. Note pickers are restricted to the library.

1. **Filename**: the term itself.
2. **Category**
3. **Aliases**
4. **Short definition**
5. **Reference work**: note-list picker, no `expectedClass`.
6. **Related**: note-list picker, `expectedClass: ['definition']`.
7. **Affiliations**, **Context**, **Tags**, and schema fields.

## 7. Command
---

`create-definition.ts`. Id: `library-create-definition`. Operational.

## 8. Open Items
---

No open items at this time.

## 9. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. Removed constructor resolution. |
| 2026-08-25 | Initial spec and modal design. |
