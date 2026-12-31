---
class: archive
category:
  - specification
affiliations:
created: 2026-09-05
modified: 2026-12-30
context:
  - "[[Mechanician SPEC]]"
  - "[[Accession Specification]]"
  - "[[Library Module]]"
  - "[[Collection.js Specification]]"
  - "[[Periodical.js Specification]]"
  - "[[Author.js Specification]]"
  - "[[Works.js Specification]]"
  - "[[Apparatus Library Property Taxonomy]]"
tags:
---
The Accession rules of the Library module. [[Accession Specification]] describes how the engine performs them.

## Contents
---

```toc
```

## 1. Creation Order
---

```
Periodical → Collection → Works
                              ↑
           Author (any time before the note that references it)
```

A note must exist before a picker can offer it. `Periodical.authors`/`collections`, `Collection.authors`/`works`, and `Author.works`/`collections` start empty.

## 2. Trigger Map
---

All rules are strict.

| Row | Declared by | Rule `id` | Reads | Pushes into | Target field | Value |
| --- | ----------- | --------- | ----- | ----------- | ------------ | ----- |
| 1 | `Collection` | `periodical:collections` | `periodical` | `periodical` | `collections` | The Collection |
| 2 | `Works` | `authors:works` | `authors`, `editors`, `translators` | `author` | `works` | The work |
| 3 | `Works` | `authors:collections` | Same as row 2 | `author` | `collections` | The work's `collections` |
| 4 | `Works` | `collections:works` | `collections` | `collection` | `works` | The work |
| 5 | `Works` | `collections:authors` | `collections` | `collection` | `authors` | The work's `authors` |
| 6 | `Works` | `collections.periodical:authors` | `collections`, then each one's `periodical` | `periodical` | `authors` | The work's `authors` |

- `Interview` adds `interviewer` and `interviewee` to the fields read by rows 2 and 3.
- A work with no `collections` pushes nothing for rows 3–6.
- Only `authors` reaches a Collection or Periodical. A work's `editors` and `translators` do not.

## 3. Fields No Rule Writes or Reads
---

- `Chapter.parent-work`, `Entry.reference-work`, `Lecture.event`, `Report.commissioning-body`, `Review.subject-work`, `Thesis.institution`, `Thesis.advisor`.
- `cites`, `related`, `context`.
- `Collection.editors`, `Collection.translators`, `Periodical.editors`: curator-entered.
- `Collection.cover-card`.

## 4. Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-30 | Ported to Mechanician's declared rules. |
| 2026-09-05 | Extracted from [[Accession Specification]]. |
