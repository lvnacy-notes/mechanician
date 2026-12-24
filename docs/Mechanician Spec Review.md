---
class: archive
category:
  - specification
affiliations:
created: 2026-12-16
modified: 2026-12-16
context:
tags:
---

Review of the Mechanician SPEC revision. Cleared after each use; each review starts fresh.

**Reviewed:** `Mechanician_SPEC_1.md`, §1, §2, and the Registry subsection (formerly §3, now headed "4.1 Registry"). Every item is a find-and-replace or an insertion, located by section and quoted text. Items marked **Default** rest on a decision you have not stated; accept the replacement or substitute your own.

## Contents
---

```toc
```

## Apply as written
---

**Opening line**

- Replace the whole line with: `Mechanician: the pact heterodox code builds against, an engine that registers and validates classes and runs Accession, a rulebook of Accession rules, and the bestiary of orthodox classes.`

**§1 Scope and Purpose**

- `and manages the validation and registry of classes of heterodox code.` becomes `and registers and validates heterodox classes.`
- `by extending from a orthodox class.` becomes `by extending from an orthodox class.`

**§1.1 Definitions**

- implementer: `a curator writing custom logic implementing the Pact and extending from an orthodox class` becomes `a curator extending from an orthodox class`.
- orthodox: `operational affect` becomes `operational effect`.
- Insert, alphabetically: `| bestiary | the layer of orthodox classes, organized by module |` and `| rulebook | the layer of named Accession rules that classes pick from |`.

**§1.2 Organization**

- Directory tree: the `catalog?/  # tbd` line is indented with a tab. Replace the tab with spaces to match its siblings.
- `bestiary` row: `the stock classes` becomes `the orthodox classes`.
- Import rules example: `nor Library's `organization`` becomes `nor Library's `place``. Library has no `organization` class.
- Rulebook anchor: `[[#5.5 Accession rulebook|rulebook]]` becomes `[[#5. Accession rulebook|rulebook]]`.

**§2 Pact**

- Intro: `heterdox` becomes `heterodox`.
- §2.1: replace `Interfaces are wiped during the build, thus a separate package is necessary for curators to produce heterodox classes. The registry and the engine verify a class satisfies the pact with handwritten guards, as schema validation does (§7.7.1).` with `The compiled plugin ships no type declarations, so curators receive the Pact as a separate package. The engine validates a class's static clauses with handwritten guards at registration, as schema validation does (§7.7.1).`
- §2.2, `classValue` rationale: `A class that extends a stock class` becomes `A class that extends an orthodox class`.
- §2.3: **Default.** Insert after the `getBody()` row: `| `postCreate()` | hook | Runs after the file write succeeds and applies the class's planned Accession rules. An override calls `super.postCreate()`. | — |`. This restores the row dropped with "Optional for implementers." The BaseClass bullet in §6.1 and the pact hooks list in §7.9 both still treat `postCreate()` as an override point. Skip if the omission was deliberate.
- §2.4, `patchRule` bullet: `(§5.5)` becomes `(§5)`.
- §2.5: insert a blank line before the `### 2.6 Pact evolution` heading.
- §2.6, rationale: `A heterodox implementation compiled against a shipped version` becomes `A heterodox class compiled against a shipped version`.

**Registry (4.1)**

- Replace the five bullets with the following. The fifth bullet is a **Default** for the creation-time check; replace it if you intend something else.

```
- Registration is the engine's admission step. Every orthodox class registers at load, and every heterodox class registers.
- Registration validates the class's static clauses (§2.2) with handwritten guards. A class that fails throws and does not register.
- Registration claims a `class` value only for a class that declares its own `classValue`. A class that extends an orthodox class and keeps its parent's `class` value claims nothing and is still validated. A `class` value already claimed by another class throws.
- Notes are found by frontmatter `class`, not by JavaScript class: an extender ships its own creation command—for example `pulpfiction-create-monograph`, which instantiates a `Pulp-Fiction-Monograph`—so subclass discovery is unnecessary in orthodox commands.
- At creation, the engine checks that the class's `fieldLayout()` contains every key of its orthodox parent's layout before it plans rules.
- The registration mechanism, the relationship to [[Apparatus Module Taxonomy]], and the module a new class belongs to are open (§6).
```

**Headings**

- The two "4.1" headings ("Registry", "Functions") collide. When Engine closes up to §3: 3.1 Registry, 3.2 Functions, 3.3 Accession entry points, 3.4 Errors.

## Decisions to state
---

- **Accession spec link.** §2.4 links `[[Accession Specification]] §2–§5`. The engine functions table, the end of "4.3 Errors", and open item 20 link `[[Accession Spec v2]]`. If v2 was renamed to Accession Specification, change those three to match. If not, revert §2.4 to v2: the project's Accession Specification has §5 as its change log, so `§2–§5` cannot be a behavior reference there.
- **`createNote()`.** **Default: drop it.** Every class extends `BaseClass` and goes through `create()`. If you accept:
  - Delete the `Implementers: `createNote()` plans, writes, and applies.` bullet in "4.2 Accession entry points."
  - Delete open item 5.
  - In open items 10, 12, and 14, replace "implementer" and "extends or implements" with "heterodox class."

## Unrevised sections: mechanical replacements
---

- "4.2 Accession entry points": `Stock and extending classes:` becomes `Orthodox and heterodox classes:`.
- "5. Accession rulebook": `a stock layer` becomes `an orthodox layer`; `Every stock class` becomes `Every orthodox class`; `as a stock class does` becomes `as an orthodox class does`.
- Open item 1: delete `The package name and how builders install it.` (resolved in §2.5), and `the stock classes` becomes `the orthodox classes`.
- Open item 17: `No stock rule` becomes `No orthodox rule`.