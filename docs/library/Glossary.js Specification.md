---
class: archive
category:
  - specification
affiliations:
created: 2026-08-25
modified: 2026-12-30
object: Glossary.ts
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Module]]"
  - "[[Apparatus Library Property Taxonomy]]"
  - "[[Library.js Specification]]"
  - "[[Definition.js Specification]]"
tags:
---
Spec for `Glossary`.

## Contents
---

```toc
```

## 1. Scope and Class Shape
---

- Extends `BaseClass` directly.
- Location: `apps/mechanician/bestiary/library/assets/Glossary.ts`.
- One per library: the dashboard note of `glossary/`, beside the `Definition` notes it indexes.
- Filename is always `Glossary`.
- `resolveFolder(app)`: the `glossary/` folder of the enclosing library.
- `categoryOptions()`: `null`.

## 2. Frontmatter Fields
---

The `BaseClass` fields only. `libraryName` and `libraryTag` are constructor options used by the body, not frontmatter.

## 3. Status Field
---

None.

## 4. Body Content
---

- **Contents**: a `toc` block.
- **Guidelines**: empty, for the curator.
- **All terms**: embed of `<library-name> Glossary.base`.
- **By category**: Dataview table grouping `class = "definition"` notes under `#<library-tag>` by `category`.
- **Change log**: empty section at the bottom.

## 5. Modal
---

No input is collected. `library-name` and `library-tag` come from the library modal or the existing library note.

## 6. Commands
---

- `library-create-library` scaffolds the folder, note, and `.base` file for a new library (see [[Library.js Specification]] §6).
- `library-create-glossary` (`create-glossary.ts`, operational) backfills an existing library. It reads `library-name` and `library-tag` from the library note and creates the folder, `.base` file, and note, each only when absent. It overwrites nothing.

Both use one jig to build the `.base` content.

## 7. Companion `.base` File
---

`<library-name> Glossary.base`, filtered to notes carrying `library-tag` with `class == "definition"`. One table view (`Glossary`): file name, category, short-definition.

## 8. Open Items
---

- The Dataview query in §4 and the `.base` structure in §7 are unverified against a working vault.

## 9. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician. No modal class. |
| 2026-08-25 | Initial spec; added the backfill command. |
