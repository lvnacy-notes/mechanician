---
class: archive
category:
  - specification
affiliations:
created: 2026-08-21
modified: 2026-12-30
context:
  - "[[Mechanician SPEC]]"
  - "[[Apparatus Module Taxonomy]]"
  - "[[Apparatus Status Taxonomy]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[citation]]"
  - "[[Library.js Specification]]"
  - "[[Aggregate.js Specification]]"
  - "[[Periodical.js Specification]]"
  - "[[Collection.js Specification]]"
  - "[[Author.js Specification]]"
  - "[[Works.js Specification]]"
  - "[[Definition.js Specification]]"
  - "[[Glossary.js Specification]]"
  - "[[Accession Specification]]"
  - "[[Library Accession Trigger Map]]"
tags:
---
The Library module of Mechanician. Where this document and [[Mechanician SPEC]] conflict, [[Mechanician SPEC]] takes precedence.

## Contents
---
```toc
```

## 1. Classes
---

| Class | Extends | `class` | Specification | Modal |
| ----- | ------- | ------- | ------------- | ----- |
| `Library` | `BaseClass` | `library` | [[Library.js Specification]] | `LibraryModal` |
| `Aggregate` | `BaseClass` | — | [[Aggregate.js Specification]] | `AggregateModal` |
| `Periodical` | `Aggregate` | `periodical` | [[Periodical.js Specification]] | `PeriodicalModal` |
| `Collection` | `Aggregate` | `collection` | [[Collection.js Specification]] | `CollectionModal` |
| `Works` | `BaseClass` | — | [[Works.js Specification]] | `WorksModal` |
| `Article` | `Works` | `article` | [[Works.js Specification]] | `ArticleModal` |
| `Chapter` | `Works` | `chapter` | [[Works.js Specification]] | `ChapterModal` |
| `Entry` | `Works` | `entry` | [[Works.js Specification]] | `EntryModal` |
| `Essay` | `Works` | `essay` | [[Works.js Specification]] | `EssayModal` |
| `Interview` | `Works` | `interview` | [[Works.js Specification]] | `InterviewModal` |
| `Lecture` | `Works` | `lecture` | [[Works.js Specification]] | `LectureModal` |
| `Monograph` | `Works` | `monograph` | [[Works.js Specification]] | `MonographModal` |
| `Record` | `Works` | `record` | [[Works.js Specification]] | `RecordModal` |
| `Report` | `Works` | `report` | [[Works.js Specification]] | `ReportModal` |
| `Review` | `Works` | `review` | [[Works.js Specification]] | `ReviewModal` |
| `Thesis` | `Works` | `thesis` | [[Works.js Specification]] | `ThesisModal` |
| `Author` | `BaseClass` | `author` | [[Author.js Specification]] | `AuthorModal` |
| `Definition` | `BaseClass` | `definition` | [[Definition.js Specification]] | `DefinitionModal` |
| `Glossary` | `BaseClass` | `glossary` | [[Glossary.js Specification]] | — |

## 2. Class Hierarchy
---

This section is the authoritative statement of class inheritance for the Library module.

- `BaseClass` → `Library`
- `BaseClass` → `Works` → `Article`, `Chapter`, `Entry`, `Essay`, `Interview`, `Lecture`, `Monograph`, `Record`, `Report`, `Review`, `Thesis`
- `BaseClass` → `Aggregate` → `Collection`, `Periodical`
- `BaseClass` → `Author`
- `BaseClass` → `Definition`
- `BaseClass` → `Glossary`

`Works` and `Aggregate` are abstract. The runtime adds both to the registry as orthodox classes, so a subclass's layout is checked against them. Every other class in §1 is registered.

## 3. Project Layout
---

```sh
apps/mechanician/bestiary/library/
├── assets/                 # object and modal classes
├── citation/               # citation engine
├── jigs/                   # shared helpers and vocabularies
├── create-<class>.ts       # commands
└── register.ts             # command registration
```

- Each file holds at most one class.
- Exported types live in the Pact. Library classes are served in the `library` API namespace and exported through the bestiary barrel.
- Library imports `pact`, `engine`, `rulebook`, and the orthodox classes on its own inheritance chain.

## 4. Module and Containers
---

- Library is a per-vault module toggle. Its commands are visible only while the toggle is on, enforced in each command's `checkCallback`.
- A library is a container: a folder whose root holds a note with `class: library`.
- `library-create-library` is a scaffold command. Every other Library command is operational and visible only when the nearest container is a library.
- The enclosing library is the nearest container found by the engine's `resolveContainer`. A library helper throws when the result is a conflict or is not a library.
- The library folder is the folder holding the library note. Works, Aggregate, Author, Definition, and Glossary folders resolve beneath it.

## 5. Data Flow
---

1. The command checks its gate and loads the container schema.
2. The modal collects input. Relational fields are filled by note pickers.
3. The command resolves the folder, merges `library-tag` into `tags`, and constructs the object. Works leaves and Collections compute their citations here (see [[citation]]).
4. `create()` hands the note to the engine, which composes frontmatter from `fieldLayout()` and `fieldValue(key)`, plans Accession, writes the note, applies the pushes, and calls `postCreate()`.

Constructors resolve no relational fields. Fields named by an Accession rule are resolved by the engine when it plans the pass. Other relational fields are stored as the pickers write them. The rules are listed in [[Library Accession Trigger Map]].

## 6. Schemas and Extension
---

- Per-library frontmatter fields and category values come from the container schema ([[Mechanician SPEC]] §7).
- Behavior beyond what a schema provides comes from a heterodox class extending a Library class, registered through the API.
- A schema cannot add category values to a class with no fixed vocabulary.
- Frontmatter keys and values cannot contain `#`, including URLs with fragments.

## 7. Errors
---

Library code throws and does not log. A failure is reported once, as described in [[Mechanician SPEC]] §10. Accession failures follow [[Accession Specification]] §4.

## 8. References
---

- [[Mechanician SPEC]]
- [[Apparatus Module Taxonomy]]
- [[Apparatus Status Taxonomy]]
- [[Apparatus Library Property Taxonomy]]
- [[Accession Specification]]
- [[citation]]

## Appendix: Future Considerations
---

- [ ] If the Object Resolution table becomes difficult to maintain, split it into smaller API and dependency tables. An API table could document each module's exports, inputs, outputs, and failure behavior, while a dependency table could document the modules and callers that use each resolver. {{operonId:: z3owsei}} {{status:: Project.Brainstorming}} {{priority:: F}} {{datetimeCreated:: 2026-08-22T16:45:27}} {{datetimeModified:: 2026-08-22T16:45:46}}

## Appendix: Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. Added `Definition` and `Glossary`. Removed the `.codex` tooling, dependency, and file inventory sections. |
| 2026-10-22 | Documented resolver and Accession helper locations. |
| 2026-08-25 | Aligned with [[Works.js Specification]] and added cross-reference notes. |
| 2026-08-22 | Renamed the cascade mechanism to Accession. |
| 2026-08-21 | Initial spec. |
