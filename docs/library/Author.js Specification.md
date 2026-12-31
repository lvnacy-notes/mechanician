---
class: archive
category:
  - specification
affiliations:
created: 2026-08-22
modified: 2026-12-30
object: Author.ts
modal: AuthorModal.ts
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[Apparatus Module Taxonomy]]"
  - "[[citation]]"
  - "[[Library Accession Trigger Map]]"
tags:
---
Spec for `Author`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- Extends `BaseClass` directly. It is not an `Entity`. Class hierarchy: [[Library Module]] §2.
- Location: `apps/mechanician/bestiary/library/assets/Author.ts`.
- A contributor, referenced from `authors`, `editors`, `translators`, `interviewer`, and `interviewee`.
- `categoryOptions()`: `author`, `editor`, `translator`, `interviewer`, `interviewee`. Descriptive only, with no effect on pickers, Accession, or citations.
- `resolveFolder(app)`: the `authors/` folder of the enclosing library. Throws outside a library.

## 2. Frontmatter Fields
---

| Field | Type | Notes |
| ----- | ---- | ----- |
| `prefix` | string | E.g. `Dr.`. Never rendered in citations. |
| `first-name` | string | Free text. |
| `last-name` | string | Required, enforced by the command. |
| `suffix` | string | E.g. `Jr.`, `III`. Rendered when present. |
| `collections` | wikilink array | Filled by Accession. |
| `works` | wikilink array | Filled by Accession, undifferentiated by role. |
| `homepage` | string | URL. |

Layout: `class`, `category`, `affiliations`, `created`, `modified`, `prefix`, `first-name`, `last-name`, `suffix`, `collections`, `works`, `homepage`, `context`, `tags`.

## 3. Status Field
---

None.

## 4. Body Content
---

A `## works` section:

- **All works**: Dataview table (`file.link AS Title`, `year AS "Year Published"`, `collections AS Collections`), filtered to `#catalog-works` where `authors`, `editors`, `translators`, `interviewer`, or `interviewee` contains this note.
- **`### Authored`**, **`### Edited`**, **`### Translated`**: the same columns, filtered on the one field.
- **`### Interviews`**: `interviewer` or `interviewee` contains this note. Columns: `file.link AS Work`, `Interviewee`, `Interviewer`.

Each subsection leaves room for curator notes beneath its table.

## 5. Accession
---

`Author` declares no rules and is only a target. `works` and `collections` are filled by rules on `Works` (`authors:works`, `authors:collections`), which `Interview` extends to `interviewer` and `interviewee`. The curator may edit both fields by hand to correct or backfill.

## 6. Relational Fields
---

`collections` and `works` are never resolved by `Author`. The citation engine reads `prefix`, `first-name`, `last-name`, and `suffix` from an Author note and writes nothing back.

## 7. Modal
---

Location: `apps/mechanician/bestiary/library/assets/AuthorModal.ts`, extending `BaseModal`.

1. **Filename**
2. **Category**: `buildCategorySetting()`, which renders a selector.
3. **Prefix** (placeholder `e.g. Dr.`)
4. **First name**
5. **Last name**
6. **Suffix** (placeholder `e.g. Jr., III`)
7. **Homepage** (placeholder `https://...`)
8. **Affiliations**, **Context**, **Tags**, and schema fields.

## 8. Command
---

`create-author.ts`. Id: `library-create-author`. Operational. Throws when `last-name` is empty, then creates the note and opens it.

## 9. Open Items
---

No open items at this time.

## 10. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. |
| 2026-08-25 | Added cross-reference notes. |
| 2026-08-22 | Initial spec, later aligned with Accession. |
