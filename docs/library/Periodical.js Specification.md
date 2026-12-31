---
class: archive
category:
  - specification
affiliations:
created: 2026-08-16
modified: 2026-12-30
object: Periodical.ts
modal: PeriodicalModal.ts
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[Apparatus Module Taxonomy]]"
  - "[[Apparatus Status Taxonomy]]"
  - "[[Collection.js Specification]]"
  - "[[Library Accession Trigger Map]]"
tags:
---
Spec for `Periodical`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- Extends `Aggregate`. Class hierarchy: [[Library Module]] §2.
- Location: `apps/mechanician/bestiary/library/assets/Periodical.ts`.
- Tracks a periodical's whole run (title → issue → piece). A collection of collections.
- Computes no citation.
- `resolveFolder()`: inherited. Lives in `collections/`.
- `categoryOptions()`: `pulp-magazine`, `literary-magazine`, `trade-journal`, `academic-journal`, `opinion-journal`, `fanzine`, `webzine`, `newsletter`, `newspaper`, `digest`, `magazine`. Multiple values allowed.

## 2. Frontmatter Fields
---

| Field | Type | Notes |
| ----- | ---- | ----- |
| `catalog-status` | string | From `Aggregate`. |
| `issn` | string | Free text. |
| `frequency` | string | `daily`, `semiweekly`, `weekly`, `fortnightly`, `monthly`, `bimonthly`, `quarterly`, `semiannual`, `annual`, `biennial`, `irregular`. |
| `active-years` | string | Free text. |
| `circulation` | string | `active`, `hiatus`, `ceased`. |
| `authors` | wikilink array | Filled only by Accession. |
| `collections` | wikilink array | Filled only by Accession. |
| `editors` | wikilink array | Modal field. |
| `publisher` | string | From `Aggregate`. |
| `place-of-publication` | string | From `Aggregate`. |
| `genres` | string array | From `Aggregate`. |

Layout: `class`, `category`, `affiliations`, `catalog-status`, `created`, `modified`, `issn`, `frequency`, `active-years`, `circulation`, `authors`, `collections`, `editors`, `publisher`, `place-of-publication`, `genres`, `context`, `tags`.

Description and notes belong in the body, under `## notes`.

`affiliations` tracks content-level connections (characters, ideologies, recurring concepts), not links to specific notes. Its vocabulary arises per library.

## 3. Status Field
---

`catalog-status` tracks cataloging progress: `placeholder`, `raw`, `active`, `processed`, `shelved`, `archived`. `circulation` tracks the publication's own state. The two vary independently. See [[Apparatus Status Taxonomy]].

## 4. Body Content
---

An embed of `<filename> Issues.base` and a `## notes` section.

## 5. Curator Workflow
---

1. Read a piece and decide to catalog it.
2. Create any missing Author notes.
3. If the piece belongs to a Collection that does not exist, create its Periodical first when it has one, then the Collection.
4. Create the Works note.

Accession fills `authors` and `collections` from there.

## 6. Accession
---

`Periodical` declares no rules and is only a target:

- `collections`, from `Collection`'s `periodical:collections`.
- `authors`, from `Works`' `collections.periodical:authors`.

## 7. Relational Fields
---

`editors` is stored as picked and never resolved. `authors` and `collections` have no modal fields.

## 8. Modal
---

Location: `apps/mechanician/bestiary/library/assets/PeriodicalModal.ts`, extending `AggregateModal`.

1. **Filename**
2. **Category**
3. **Catalog status**
4. **ISSN**
5. **Frequency**
6. **Active years**
7. **Circulation**
8. **Editors**
9. **Publisher** and **Place of publication**
10. **Genres**
11. **Filter tag** (placeholder `kebab-case-tag`)
12. **Affiliations**, **Context**, **Tags**, and schema fields.

## 9. Command
---

`create-periodical.ts`. Id: `library-create-periodical`. Operational.

1. Throws when `filter-tag` is empty.
2. Creates `<filename> Issues.base`.
3. Creates the note with `filter-tag` and `library-tag` merged into `tags`.

## 10. Companion `.base` File
---

`<filename> Issues.base`, filtered on `file.hasTag("<filter-tag>")` and `'class == "collection"'`. `filter-tag` is not a stored property. The curator applies the same tag to each issue of the periodical.

## 11. Open Items
---

- The field order of `issn`, `frequency`, `active-years`, and `circulation` is unconfirmed.

## 12. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. Described the body. |
| 2026-08-25 | Added cross-reference notes. |
| 2026-08-22 | Renamed the cascade mechanism to Accession. |
| 2026-08-21 | Rearranged per [[Apparatus Code Module Specification Template]]. |
| 2026-08-16 | Initial spec. |
