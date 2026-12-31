---
class: archive
category:
  - specification
affiliations:
created: 2026-08-20
modified: 2026-12-30
object: Collection.ts
modal: CollectionModal.ts
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[Apparatus Module Taxonomy]]"
  - "[[Apparatus Status Taxonomy]]"
  - "[[citation]]"
  - "[[Library Accession Trigger Map]]"
tags:
---
Spec for `Collection`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- Extends `Aggregate`. Class hierarchy: [[Library Module]] §2.
- Location: `apps/mechanician/bestiary/library/assets/Collection.ts`.
- A single periodical issue (`periodical` set), or a standalone volume such as an anthology, essay collection, or festschrift.
- `categoryOptions()`: `anthology`, `essay-collection`, `fiction`, `poetry`, `festschrift`.
- `resolveFolder()`: inherited. Collections sit beside their Periodicals in `collections/`.

## 2. Frontmatter Fields
---

| Field | Type | Notes |
| ----- | ---- | ----- |
| `sort-title` | string | Entered in the modal. |
| `short-name` | string | At-a-glance label for `.base` card views. |
| `catalog-status` | string | From `Aggregate`. |
| `date-cataloged` | string | `YYYY-MM-DD`. |
| `year` | string | Required, enforced by the command. |
| `periodical` | wikilink | Set for a periodical issue. Resolved by Accession. |
| `volume` | string | Meaningful only with `periodical`. |
| `issue` | string | Meaningful only with `periodical`. |
| `authors` | wikilink array | Filled only by Accession. |
| `editors` | wikilink array | Modal field. |
| `translators` | wikilink array | Modal field. |
| `works` | wikilink array | Filled only by Accession. |
| `publisher` | string | From `Aggregate`. |
| `place-of-publication` | string | From `Aggregate`. |
| `citation` | string | Generated (§5). Always declared. |
| `text-source` | string | URL, wikilink, or plain text. |
| `cover` | string | Wikilink or URL, stored as entered. |
| `cover-card` | wikilink | A Core `image` note. |
| `genres` | string array | From `Aggregate`. |
| `themes` | string array | Free text. |
| `keywords` | string array | Free text. |
| `content-warnings` | string array | Advisory vocabulary. |

Layout: `class`, `category`, `affiliations`, `sort-title`, `short-name`, `catalog-status`, `created`, `modified`, `date-cataloged`, `year`, `periodical`, `volume`, `issue`, `authors`, `editors`, `translators`, `works`, `publisher`, `place-of-publication`, `citation`, `text-source`, `cover`, `cover-card`, `genres`, `themes`, `keywords`, `content-warnings`, `context`, `tags`.

## 3. Status Field
---

`catalog-status`. See [[Apparatus Status Taxonomy]].

## 4. Body Content
---

An `## abstract` section holding a placeholder comment, and a `## notes` section.

## 5. Citation Generation
---

- The constructor calls `computeCitation()` (see [[citation]]) and holds the result for `fieldValue('citation')`.
- Fields passed: `title` (the filename), `authors`, `editors`, `translators`, `year`, `periodical`, `publisher`, `placeOfPublication`.
- With `periodical` unset, the citation formats as an essay. With it set, the citation is empty.

## 6. Accession
---

- `accessionRules()` adds one strict rule, `periodical:collections`: links this Collection into its Periodical's `collections`.
- `authors` and `works` are filled by rules declared on `Works`.
- `editors` and `translators` are never filled by Accession.

See [[Library Accession Trigger Map]] and [[Accession Specification]].

## 7. Relational Fields
---

The constructor resolves no fields. `periodical` is resolved by the engine as part of its Accession rule, and an unresolvable value stops creation. `editors`, `translators`, and `cover-card` are stored as picked, and the citation engine resolves contributors when it formats. `text-source` and `cover` are stored as entered.

## 8. Modal
---

Location: `apps/mechanician/bestiary/library/assets/CollectionModal.ts`, extending `AggregateModal`.

1. **Filename**
2. **Category**
3. **Sort title**
4. **Short name**
5. **Catalog status**
6. **Date cataloged** (placeholder `YYYY-MM-DD`)
7. **Year**
8. **Periodical**: note-link picker, `expectedClass: ['periodical']`, restricted to the library.
9. **Volume**
10. **Issue**
11. **Editors**
12. **Translators**: note-list picker, `expectedClass: ['author']`.
13. **Publisher** and **Place of publication**
14. **Text source**
15. **Cover**
16. **Cover card**: note-link picker, `expectedClass: ['image']`.
17. **Genres**
18. **Themes** and **Keywords**
19. **Content warnings**
20. **Affiliations**, **Context**, **Tags**, and schema fields.

## 9. Command
---

`create-collection.ts`. Id: `library-create-collection`. Operational. Throws when `year` is empty.

## 10. Open Items
---

- The Dataview query listing a Collection's contents in its body is not written.

## 11. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. Renamed `source` to `text-source`. Scoped `cover-card` to `image`. |
| 2026-08-25 | Added cross-reference notes. |
| 2026-08-22 | Added `works`. |
| 2026-08-20 | Initial spec. |
