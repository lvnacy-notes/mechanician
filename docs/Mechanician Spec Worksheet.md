---
class: archive
category:
  - specification
affiliations:
created: 2026-12-16
modified: 2026-12-23
context:
tags:
---

Working notes for the Mechanician SPEC. Items here are unresolved; each moves into the SPEC once settled.

Section numbers refer to the SPEC modified 2026-12-21. Open items are cited by name. Code references are to branch `feat/initial-development` at `86b9f58`.

## Contents
---

```toc
```

## 1. Decisions for the first release
---

| Id | Question | SPEC | Code today | Proposal | Answer |
| --- | --- | --- | --- | --- | --- |
| D4 | What is the `categoryOptions` container argument? (Container argument) | §2.2 takes `container`. | No argument. | Drop it. An optional argument can be added later. | |
| D5 | Where is the instance member list settled from? (Instance member list) | A `BaseClass` specification not yet reviewed. | `BaseClass.ts` and `base-class.ts` in the pact. | Settle it from the code. | |
| D6 | Is there a modal pact? (Modal pact) | Undecided. | `BaseModal` is declared in the pact. | No separate modal pact; `BaseModal`'s public surface is the pact. Builder signatures still need a ruling. | |
| D7 | Is the registry its own layer? | §1.2 has no `registry/` directory or layer row. | `apps/mechanician/registry/`. | None until answered. | |
| D8 | Which API namespaces exist? (Names) | §7.9 lists no `engine` or `registry`. | `core`, `engine`, `registry`. | Add both to §7.9. | |

## 2. Accession limits accepted
---

- Notes sharing a name can be confused. The curator selects, and corrects a wrong link by hand.
- A rule's `targetField` is not checked against the target's class.

## 3. To check in the text
---

- SPEC places the migration update "preferably before `Entity` ships", which is now the first release. Confirm whether that stands.

- §7.5 refers to `src/` twice; the branch has no `src/` directory.
- §7.7.4, "Adding a slot", step 4 says `<n>` marker. Confirm whether `<name>` is meant.
- §7: where each subsection belongs (Placement).

## 4. To verify by running
---

- In a live vault: the modal stays open with its values after a strict failure.

- The patched frontmatter writer in a live vault. Its tests run against a mock of `stringifyYaml`.
- Whether any `Story` or `Manuscript` frontmatter value, such as `sorting-spec`, holds `#`, which now throws.
- `instanceof` across the CodeScript Toolkit boundary: an external script must extend the exact `BaseClass` object `api.v1` serves.
- `Stress/Out/Results.md` holds no results. Track B of the Stress Test Worksheet tests implementing without extending, which the extend-only model excludes.

## 5. Code that trails the SPEC
---

These need no SPEC decision.

- `stock/` is `bestiary` in the SPEC.
- `ClassRegistry.register()` throws for a subclass that keeps its parent's `class` value; §3.1 validates it and claims nothing.
- `AccessionRule` has no `id` (§2.4). Errors and skips name a rule by position.
- `accessionRules()` is optional in the code, and `BaseClass` does not define it; SPEC §2.2 has `BaseClass` return an empty list.
- `engine.createNote` still accepts any instance.
- `packages/pact` declares `BaseClass` and `BaseModal` only; the Pact covers every orthodox class the API serves.

## 6. Engine defects to fix before building on it
---

Found by reading the engine and running the branch's checks at `86b9f58`.

| Defect | Evidence |
| --- | --- |
| `typecheck` and `lint` fail on a fresh clone until `build:pact` has run. CI runs both first. | Reproduced locally; no CI run observed. |
| The tests cover settings, runtime, the frontmatter writer, and single-link Accession only. None cover the rest of the engine, the registry, `BaseClass`, or `BaseModal`. | The patches add frontmatter writer, cardinality, transfer, and note creation tests; 50 tests pass with the patches. |
| Rule and layout validation are each written twice. | `guards.ts`, `validate-rule.ts`, `class-static.ts`. |
| At the vault root, `parent.path` is `/`, so the note path is built as `//name.md`. | Read from code; unverified in a live vault. |

## 7. Not blocking the first release
---

The open items on Library documentation and the taxonomy gap concern Library. Schema note instructions are wording only. `Entity` ships with Core, so the rulebook, inherited-rule, and Accession items now touch the first release.