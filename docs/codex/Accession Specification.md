---
class: archive
category:
  - specification
affiliations:
created: 2026-08-22
modified: 2026-12-25
context:
  - "[[Mechanician SPEC]]"
  - "[[Library Accession Trigger Map]]"
tags:
---
Spec for Accession: the creation-time reverse-edge push the Mechanician engine performs from the rules a class declares.

A line marked **[Settled]** records a decision that is not reopened. A revision keeps the line and its marker.

## Contents
---

```toc
```

## 1. Scope and Purpose
---

- A relational field is a directed edge. A note holding a wikilink knows the note it points to, and the referenced note has no built-in record of being referenced.
- Accession supplies that record. When a note is created, the engine writes into a relational field on each note the class's rules reach.
- A class declares rules through `static accessionRules()`. The engine alone plans and applies them. A class that extends another inherits its parent's rules. `BaseClass` returns an empty list.
- Accession runs at creation, and on demand through `runAccession()`. Editing a relational field afterward changes no other note, and reconciling it is the responsibility of whoever made the edit.

## 2. Rules
---

```ts
interface AccessionRule {
	id: string;
	from: string[];
	through?: string;
	targetField: string;
	cardinality: 'one' | 'many';
	targetClass: string[];
	values: 'self' | { fields: string[] };
	strict: boolean;
	onConflict?: { releaseFrom: string; recordIn?: string };
}
```

| Member | Purpose | Rationale |
| --- | --- | --- |
| `id` | Names the rule. Required, and unique within a class's rule list. | Errors, and a subclass changing a parent's rule, identify it by name. **[Settled]** |
| `from` | Fields on the creating note whose links identify the target notes. | — |
| `through` | Optional field read off each note that `from` reaches. The links it holds, resolved relative to that note, become the targets in place of it. | One hop reaches a note the creating note does not link to. |
| `targetField` | Field on each target that receives the push. | — |
| `cardinality` | Required. `'many'` appends to a list field. `'one'` writes a single link to a text field. A rule list declaring one `targetField` both ways is rejected. | Obsidian gives a property name one type across the vault, and an empty key does not say which. **[Settled]** |
| `targetClass` | The `class` values a target may have. Required and non-empty. | A rule without it would push into any note it reaches. |
| `values` | What is pushed. `'self'` is a link to the creating note. `{ fields }` is the notes linked from those fields of the creating note. | — |
| `strict` | When `true`, a planning failure or a cardinality conflict is an error. When `false`, the failed link or target is skipped and reported. | — |

| `onConflict` | Optional, on a `'one'` rule only. Lets the rule replace a different value in the target field. `releaseFrom` names the list on the previous note from which the target is removed. `recordIn` names a list on the target that records previous values. | Without it a value is never replaced. |

The engine validates every rule list before using it, both at registration and at creation. A rule whose `from` or `values.fields` names a field outside the class's `fieldLayout()` is rejected.

## 3. The Pass
---

### 3.1 Order

`BaseClass.create()` runs the pass through the engine:

1. Check that no file exists at the note's path.
2. Validate the rules and plan every push.
3. Compose the note's frontmatter and body.
4. Write the note.
5. Apply the planned pushes.
6. Show the skip Notice, when a lenient rule skipped anything.
7. Call `postCreate()`.

A failure in steps 1–4 writes nothing and pushes nothing.

**Rationale.** Planning first means an unresolvable link cannot leave a half-linked note behind.

### 3.2 Planning

For each rule, in list order:

- The links in the `from` fields are read through `fieldValue(key)`. A note the engine has just written is read from the written fields until Obsidian caches it.
- A field value may be one string or a list. Empty strings and non-string items are ignored.
- Each link resolves relative to the note that holds it. A string that is not a wikilink, or that does not resolve, is a planning failure.
- With `through`, the field is read from each intermediate note's cached frontmatter. The intermediate note's `class` is not checked.
- Targets are deduplicated by path. Each target's cached `class` must be in `targetClass`.
- Links in `values.fields` are resolved whether or not a target remains. Linked values are deduplicated, and their `class` is not checked.
- A link in a `from` or `values.fields` field that names no note is removed from the created note's own frontmatter by a lenient rule, and reported in the skip Notice. **[Settled]**
- Every value is a bare `[[basename]]`. A value holding `#` throws, whatever `strict` says.
- A `'one'` rule that finds more than one value is a planning failure.
- For a `'one'` rule without `onConflict`, a target whose field names a different note is a planning failure. For any `'one'` rule, so is a target whose field holds something other than text, and so is a second value for the same field of the same target within one pass.
- Each remaining target receives each value.

### 3.3 Applying

- Each push is made through Obsidian's `processFrontMatter`.
- `'many'`: a missing or empty field becomes a list. A field holding anything other than a list fails that push.
- `'one'`: a missing or empty field receives the link as text. A field holding a list fails that push. Without `onConflict`, a field that names a different note by the time of the push is not overwritten: a strict rule records a failed push, and a lenient rule records a skip. **[Settled]**
- A push is unchanged when the list already names the same note. Entries are compared by basename, with alias, heading, block reference, and folder path removed. Existing entries are not rewritten.

**Rationale for comparing basenames.** A hand-written link with an alias or path names the same note as the bare link. Notes sharing a basename compare as the same note.

### 3.4 Transfer

A `'one'` rule with `onConflict`, meeting a field that names a different note: **[Settled]**

1. Appends the previous value to `recordIn`, when declared, unless it is already the last entry. It is recorded as a bare `[[basename]]`. A previous value that names no note is not recorded.
2. Writes the new link to the target field, in the same frontmatter write as step 1.
3. Removes the target from `releaseFrom` on the previous note. A previous value that names no note has nothing to release.
4. Raises one Notice for the pass, naming each moved field, its previous value, and its new value.

A `recordIn` field that is not a list fails the push and changes nothing. A failed release leaves the transfer in place and is a failed push.

**Rationale for appending repeats.** The record is a chain, so a note that held the value twice, with another between, appears twice.

### 3.5 `runAccession(source, rules)`

Plans and applies a rule list for a note object, without writing that note or calling `postCreate()`. It does not remove dead links from that note. It does not check that the note exists. The source's class needs a `classValue` and a `fieldLayout()`.

## 4. Failure Model
---

| Failure | Strict rule | Lenient rule |
| --- | --- | --- |
| Unresolvable link | Throws before the write. | The link is skipped, and dropped from the created note when that note holds it. |
| Target `class` not allowed | Throws before the write. | The target is skipped. |
| Cardinality conflict found in planning | Throws before the write. | The target is skipped. |
| Cardinality conflict found at the push | Recorded as a failed push. | Recorded as a skip. |
| Push fails for another reason | Recorded; the pass continues. | Recorded; the pass continues. |

- A failed push does not stop creation. The pass continues, one Notice names what landed and what failed, `postCreate()` runs, and the command receives the note. The curator fills in what is missing. **[Settled]**
- `runAccession()` throws an `AccessionError` after a pass with a failed push.
- A successful pass reports what it pushed, transferred, left unchanged, and skipped.
- The engine throws and does not log. A modal submission is reported once by the modal, which stays open when nothing was written. Any other failure is reported once by the command's error boundary.
- A lenient skip raises one Notice for the pass. **[Settled]**

## 5. Scope Boundaries
---

- Accession covers only fields on a target note that are populated through this pass. A field collected through that note's own modal or curator input alone is outside it.
- A note resolving links it already holds, without writing to another note, is not Accession.
- Note pickers list each note by its path from the vault root, so the curator can tell duplicate names apart. **[Settled]**
- Rule strictness is tightened during battle testing, not before. **[Settled]**

## 6. Open Items
---

- Audit and replay of Accession are planned.
- Accession commands are a possible future addition. **[Settled]**

## Appendix: Specification Change Log
---

| Date | Change |
| ---- | ------ |
| 2026-12-25 | Added the **[Settled]** marker. Recorded duplicate names and rule strictness (§5) and Accession commands (§6). |
| 2026-12-23 | A lenient rule drops links that name no note from the created note. A transfer does not record them. A failed push no longer stops creation. Rules naming unknown fields are rejected. New notes are readable before Obsidian caches them. |
| 2026-12-22 | Added `cardinality` and single-link behavior. The skip Notice precedes `postCreate()` and is shown when a push fails. Added `onConflict` and transfer behavior (§3.4). |
| 2026-12-21 | Rewritten to describe Accession as performed by the Mechanician engine from declared rules: rule members, pass order, planning, applying, and failure behavior. |
| 2026-09-05 | Rewritten to describe Accession as a general reverse-edge population pattern. The trigger map was extracted to [[Library Accession Trigger Map]]. |
| 2026-08-25 | Extended the porting note to name Library Module §3. |
| 2026-08-23 | Renamed "Cascade Mechanism" references to "Accession." |
| 2026-08-22 | Initial spec. |