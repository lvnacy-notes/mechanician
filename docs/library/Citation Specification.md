---
class: archive
category:
  - specification
created: 2026-08-19
modified: 2026-12-30
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Accession Specification]]"
  - "[[Author.js Specification]]"
  - "[[Collection.js Specification]]"
  - "[[Periodical.js Specification]]"
tags:
---
Spec for the Library module's citation engine.

## Contents
---
```toc
```

## 1. Architecture
---

- Two jobs, kept in separate files: **grab** (resolve wikilinks against real notes, the only part touching the Obsidian API) and **parse** (format resolved data into a citation string with pure functions).
- Called from a Works leaf or `Collection` constructor at note creation. Citations are not recomputed.
- Adding a leaf class means adding one function per style and registering it in `FORMATTERS`.

All paths are relative to `apps/mechanician/bestiary/library/`.

| Module | Path |
| ------ | ---- |
| `resolve-authors.ts` | `citation/` |
| `resolve-titles.ts` | `citation/` |
| `resolve-collection-fields.ts` | `citation/` |
| `punctuation.ts` | `citation/` |
| `elements.ts` | `citation/` |
| `resolve-library-note.ts` | `jigs/` |
| `citation-engine.ts` | `citation/` |
| `name-format.ts` | `citation/` |
| `mla.ts`, `apa.ts`, `chicago.ts` | `citation/` |

## 2. Resolution Layer
---

This section is authoritative for citation resolution. Accession resolves its own fields through the engine. Note lookup is the engine's `resolveNoteFile()`, which throws when a value is not a wikilink or does not resolve. Frontmatter is read with `readFrontmatter()`. Nothing is written back.

### `resolve-authors.ts`

- `resolveAuthor(app, sourcePath, rawWikilink)` returns `{ prefix, first, last, suffix }` from the Author note's `prefix`, `first-name`, `last-name`, and `suffix`, each `''` when absent.
- `resolveAuthors(app, sourcePath, rawWikilinks)` maps it over a list. Empty or absent input yields `[]`.

### `resolve-titles.ts`

- `resolveNoteTitle(app, sourcePath, rawWikilink)` returns the note's basename.
- `resolveNoteTitles(app, sourcePath, rawWikilinks)` maps it over a list.
- `resolveOptionalNoteTitle(app, sourcePath, raw)` resolves only a bracketed value and passes plain text through. A bracketed value that does not resolve still throws.

### `resolve-collection-fields.ts`

`resolveCollectionFields(app, sourcePath, rawWikilink)` returns the `periodical`, `volume`, and `issue` of an Article's first Collection, with `periodical` as the Periodical's title and missing values `''`. It throws when either link does not resolve.

### Citation style

`resolveCitationStyle()` reads `citation-style` from the enclosing library note. It throws outside a library or when the value is missing.

## 3. Dispatch Layer — `citation-engine.ts`
---

### `FORMATTERS` registry

Keys: `apa`, `chicago-author-date`, `mla`. Each maps the 12 citable class values (`article`, `chapter`, `collection`, `entry`, `essay`, `interview`, `lecture`, `monograph`, `record`, `report`, `review`, `thesis`) to that style's formatter. Chicago notes-bibliography is not implemented.

### `computeCitation({ app, path, folder, classValue, fields })`

1. Reads the style with `resolveCitationStyle()`, and throws when the style has no formatter for the class.
2. Resolves `fields`:
   - `authors`, `editors`, `translators`, `interviewer`, `interviewee` to name parts.
   - `collections` to note titles.
   - `parentWork`, `subjectWork`, `commissioningBody`, `institution`, `periodical` to a note title, when present.
   - `referenceWork`, a list holding one entry, to that entry's note title.
   - For an `article`, `periodical`, `volume`, and `issue` from its first Collection.
3. Returns the formatter's output.

`event` is passed through as given. `Lecture` resolves it with `resolveOptionalNoteTitle()` before calling.

## 4. Formatting Layer
---

Pure functions with no Obsidian dependency.

| Module | Holds |
| ------ | ----- |
| `name-format.ts` | Name forms, initials, page ranges, name lists. `prefix` is never rendered. `suffix` is rendered when present. |
| `elements.ts` | Edition labels, `p.`/`pp.` labels, `YYYY-MM-DD` dates. |
| `punctuation.ts` | Sentence endings, quoted titles, italics. A segment gets a period only when it does not already end a sentence, and an empty segment leaves no punctuation. |

Titles of stand-alone works and containers are italicized with Markdown asterisks. Titles are printed with the capitalization they are stored with.

## 5. Per-Style Formatters
---

The styles are APA 7th edition, MLA 9th edition, and Chicago 18th edition author-date.

### Author lists

| Style | Rule |
| ----- | ---- |
| APA | All authors up to 20, the last joined with "&". From 21, the first 19, an ellipsis, and the last. |
| MLA | One inverted. Two joined with "and". Three or more: the first and "et al." |
| Chicago | First inverted, the rest in normal order. From seven, the first three and "et al." |

### Missing author or date

| Style | No author | No date |
| ----- | --------- | ------- |
| APA | Editors, else the title, take the author position. | `(n.d.)` |
| Chicago | Editors, else the title, take the author position. | `n.d.` |
| MLA | The entry starts with the editors, else the title. | Omitted. |

A report with no author uses `commissioningBody`. An interview uses `interviewee`.

### Stand-alone works and parts

- `Monograph`, `Collection`, `Thesis`, and `Report` stand alone.
- `Essay` and `Record` are parts when they have a collection, and stand alone otherwise.
- `Chapter` is part of `parentWork`, and `Entry` of `referenceWork`.
- A `Collection` with `periodical` set has no citation.

Place of publication is not printed by any style.

### Thesis degree labels

| `degree` | APA | MLA | Chicago |
| -------- | --- | --- | ------- |
| `Doctoral` | Doctoral dissertation | PhD dissertation | PhD diss. |
| `Master's` | Master's thesis | master's thesis | Master's thesis |

## 6. Change Log
---


| Date       | Change        |
| ---------- | ------------- |
| 2026-12-30 | Ported to Mechanician. Corrected the Article field contract and dispatch description. Brought the formatters to APA 7, MLA 9, and Chicago 18. |
| 2026-08-25 | Added inline cross-reference notes marking duplicated content and where it must also be updated: §1's file layout table (restated in Library Module §5, Citation Engine section), §2 Resolution Layer (restated in Library Module §5 and Author.js/Collection.js/Periodical.js/Works.js). No content changed. |
| 2026-08-23 | Added `[[Accession Specification]]` to `context` (previously only `[[Accession Implementation]]` was linked). Noted in §2 that `resolveNoteFile()` and `toWikilink()` are also called directly by Accession's `postCreate()` pushes on `Work.js`/`Collection.js`, and that no other resolver in this layer (`resolveAuthor`/`resolveAuthors`, `resolveNoteTitle`/`resolveNoteTitles`, the lenient variants) is used by Accession. No change to the Dispatch or Formatting layers — `generateCitation()` is never called by Accession, since Accession never computes a citation. |
| 2026-08-19 | Initial Spec. |