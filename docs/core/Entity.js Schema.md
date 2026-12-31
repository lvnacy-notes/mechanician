---
class: archive
category:
  - specification
affiliations:
created: 2026-08-28
modified: 2026-12-29
object: Entity.js
context:
  - "[[Entity.js Specification]]"
  - "[[Mechanician SPEC]]"
  - "[[Accession Specification]]"
tags:
---
Schema reference and visualization for `Entity.js`, aligned with [[Entity.js Specification]]. Scope matches the specification exactly: `Entity`, `Constituent`, and the seven core leaves. Module-specific extensions (`LibraryEntity`, `CreativeEntity`, etc.) are out of scope for both documents.

## Contents
---
```toc
```

## 1. Legend
---

| Diagram notation | Meaning |
| --- | --- |
| `──►` solid arrow | Relational field, **strict**: an unresolvable link writes no note |
| `┄┄►` dashed arrow | Relational field, **lenient**: an unresolvable link does not stop creation |
| `····►` dotted arrow | **Accession-only** field — filled by an Accession push from the engine, no modal field |
| `╌╌►` mixed-style arrow | Relational-or-free-text field — relational when bracketed, free text otherwise; a bracketed value must resolve |

## 2. Class Hierarchy
---

```mermaid
classDiagram
    class BaseClass
    class Entity {
        +aliases
        +source
        +related
    }
    BaseClass <|-- Entity

    class Constituent {
        +part-of
        +membership
        +founder
        +founded
        +possessions
        +events
    }
    Entity <|-- Constituent

    class Person
    class Organization
    class BeliefSystem
    Constituent <|-- Person
    Constituent <|-- Organization
    Constituent <|-- BeliefSystem

    class Place
    class Artifact
    class Event
    class Timeline
    Entity <|-- Place
    Entity <|-- Artifact
    Entity <|-- Event
    Entity <|-- Timeline
```

- `Entity` and `Constituent` are both real, shared, `abstract` classes.
- `Person`/`Organization`/`Belief-System` extend `Constituent`. The remaining four leaves extend `Entity` directly.
- All seven leaves are directly instantiable, each with its own creation command — no leaf is abstract.

| Leaf | `class` value |
| --- | --- |
| `Person` | `person` |
| `Organization` | `organization` |
| `Belief-System` | `belief-system` |
| `Place` | `place` |
| `Artifact` | `artifact` |
| `Event` | `event` |
| `Timeline` | `timeline` |

`Entity` and `Constituent` carry no `class` value.

## 3. Entity-Level Shared Fields
---

| Field | Type | Resolution |
| --- | --- | --- |
| `aliases` | string array | Obsidian native property. Not resolved. |
| `source` | wikilink array | Lenient: an unresolvable link is kept as written. A module extension sets its own strictness — see [[Entity.js Specification]] §2. |
| `related` | wikilink array | Lenient. |
| `class`, `category`, `affiliations`, `created`, `modified`, `context`, `tags` | — | Standard via `BaseClass`. |

- `category` is written as an array on every leaf, empty when the leaf carries no vocabulary (`Timeline`).
- `context` is never resolved by `Entity`. It is written raw, as entered.
- `created` is set automatically at instantiation.

```mermaid
graph LR
    AnyLeaf["Any Entity Leaf"] -.->|source, lenient on core leaves| Work["Referenced note"]
    AnyLeaf -.->|related, lenient| AnyLeaf2["Any Entity Leaf"]
```

## 4. Body Composition
---

```mermaid
flowchart TD
    A["getBodyIntroduction()<br/>## Summary — fixed"] --> B["getBodyDashboard()<br/>shared, unchanged across every leaf"]
    B --> C["getBodyHistory()<br/>backstory/provenance — empty scaffold"]
    C --> D["getBodyAccessory()<br/>leaf-overridable"]
    D --> E["getBodyFreeform()<br/>## notes — fixed"]
```

`getBodyDashboard()` renders a `source` table, a `related` table, and an `affiliations` table listing the other notes that share this note's `affiliations`, without repeating the note's own values, sorted by [[Apparatus Affiliations Taxonomy]] category prefix. A note shares an affiliation when its own `affiliations` contains a value recorded in this note's `affiliations`. This is the only body section that queries `affiliations` directly. Leaf-specific tables live in `getBodyAccessory()` ([[Entity.js Specification]] §5).

Dashboard and Accessory tables are Dataview queries in the minimal form `TABLE WITHOUT ID file.link AS Title, category AS Category`. Further columns are deferred until objects have been instantiated. Each table is one of two kinds:

- **Table A** lists the notes in this note's own `<field>`.
- **Table B** lists the notes whose own `<field>` links to this note, which surfaces links that are not reciprocated. `source`, `related`, `allies`, and `rivals` use Table B.

The leaf table below names the fields that get both tables. Table A shows what Accession pushed. Table B queries the counterpart field that points at this note, so a push that Accession missed shows as a difference between the two. No tables are raised for the other curator-entered fields, since frontmatter already shows what they point at.

| Field filled by Accession | Counterpart queried by Table B |
| --- | --- |
| `membership` | `part-of` |
| `founded` | `founder` |
| `possessions` | `possessor` |
| `events` | `timeline` on `Timeline` |

| Leaf | `getBodyAccessory()` content |
| --- | --- |
| `Person` | Table B for `allies`, `rivals`; A and B tables for `possessions`, `founded`. |
| `Organization` | A and B tables for `membership`, `founded`, `possessions`. |
| `Belief-System` | Postulates/doctrine prose; A and B tables for `membership`, `founded`. |
| `Place` | Not overridden. |
| `Artifact` | Not overridden. |
| `Event` | Not overridden. |
| `Timeline` | A and B tables for `events`. |

## 5. Constituent Fields
---

| Field | Type | Resolution | Curator-enterable? |
| --- | --- | --- | --- |
| `part-of` | wikilink array | Strict | Yes — the sole curator-enterable side. |
| `membership` | wikilink array | — | No. Accession-only; reverse of `part-of`. |
| `founder` | wikilink array | Lenient, triple-class (`Person`/`Organization`/`Belief-System`) | Yes — `Organization`/`Belief-System` only. |
| `founded` | wikilink array | — | No. Accession-only; reverse of `founder`. |
| `possessions` | wikilink array | Lenient | Yes — `Person`/`Organization` only. Also filled by Accession from `Artifact.possessor`. |
| `events` | wikilink array | — | No. Accession-only; reverse of `Event.participants`. |

`Organization` uses all six; `Person` uses `part-of`/`founded`/`possessions`/`events`; `Belief-System` uses `part-of`/`membership`/`founder`/`founded`.

## 6. Per-Leaf Field Schemas
---

### Frontmatter order

General order for every leaf: `class`, `category`, `affiliations`, `aliases`, `created`, `modified`, {leaf fields}, `source`, `related`, `context`, `tags`. Modals build their fields in the same order.

| Leaf | Leaf fields, in order |
| --- | --- |
| `Person` | `alignment-ethics`, `alignment-morality`, `role`, `occupation`, `significance`, `part-of`, `allies`, `rivals`, `founded`, `possessions`, `events` |
| `Organization` | `membership`, `part-of`, `founder`, `founded`, `possessions`, `events` |
| `Belief-System` | `date-start`, `date-end`, `region`, `membership`, `part-of`, `founder`, `founded` |
| `Place` | None. |
| `Artifact` | `origin`, `condition`, `possessor`, `former-possessors` |
| `Event` | `date-start`, `date-end`, `timeline`, `places`, `participants` |
| `Timeline` | `date-start`, `date-end`, `events` |

### 6.1 Person

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | controlled vocabulary, pick-one, optional | `real`/`fictional` |
| `role` | string | free text | — |
| `significance` | string | free text | — |
| `occupation` | string | free text | — |
| `alignment-ethics` | string | controlled vocabulary | `lawful`/`neutral`/`chaotic` |
| `alignment-morality` | string | controlled vocabulary | `good`/`neutral`/`evil` |
| `allies` | wikilink array | relational | Lenient, scoped to `Person`. |
| `rivals` | wikilink array | relational | Lenient, scoped to `Person`. |
| `part-of`, `founded`, `possessions`, `events` | — | via `Constituent` | See §5. |

Naming convention: last name, first name. No split name fields.

### 6.2 Organization

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | controlled vocabulary, stackable | `family`/`faction`/`political-party`/`guild`, stackable. A schema adds values. |
| `part-of`, `membership`, `founder`, `founded`, `possessions`, `events` | — | via `Constituent` | See §5 — the only leaf using all six. |

### 6.3 Belief-System

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | controlled vocabulary, 4 axes, 2 conditional | Domain (pick-one, required): `political`/`religious`. Political sub-axis (pick-one, shown only if `political`): `first-party`/`third-party`/`independent`. Religious sub-axis (pick-one, shown only if `religious`): `mainstream`/`denomination`/`cult`/`individual`. Ethical leaning (stackable): `benevolent`/`benevolent-neutral`/`neutral`/`neutral-malevolent`/`malevolent`. |
| `date-start` / `date-end` | date | date picker (`YYYY-MM-DD`) | Optional; absent `date-end` implies a single point. |
| `region` | wikilink or string | mixed | A `place` note or free text. A bracketed value must resolve. |
| `part-of`, `membership`, `founder`, `founded` | — | via `Constituent` | See §5. No `possessions`/`events`. |

### 6.4 Place

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | controlled vocabulary, pick-one, optional | `region`/`settlement`/`landmark`/`structure` |

No fields beyond `Entity`/`BaseClass`. Containment uses `related`.

### 6.5 Artifact

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | controlled vocabulary, 2 stackable + 1 pick-one (optional) | Nature (stackable): `mundane`/`technological`/`supernatural`. Function (stackable): `weapon`/`relic`/`document`/`tool`. Temperament (pick-one, optional): `cursed`/`blessed`/`neutral`. |
| `possessor` | wikilink (singular) | relational | Lenient, dual-class: `Person`/`Organization`. |
| `former-possessors` | wikilink array | relational | No modal control. Filled by the ownership claim (§8). |
| `origin` | wikilink or string | mixed | A `person`, `place`, or `organization` note, or free text. A bracketed value must resolve. |
| `condition` | string | controlled vocabulary | `intact`/`damaged`/`lost`/`destroyed`/`unknown`/`hidden` |

### 6.6 Event

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | controlled vocabulary, 2 stackable | Scale: `personal`/`local`/`regional`/`world-historic`. Nature: `war`/`disaster`/`political`/`discovery`/`ritual`. |
| `date-start` | date | date picker (`YYYY-MM-DD`) | Key always written; value may be empty. |
| `date-end` | date | date picker (`YYYY-MM-DD`) | Optional; absence implies single-day/point event. |
| `participants` | wikilink array | relational | Lenient, dual-class: `Person`/`Organization`. |
| `places` | wikilink array | relational | Lenient, scoped to `Place`. |
| `timeline` | wikilink (singular) | relational | Lenient, scoped to `Timeline`. |

### 6.7 Timeline

| Field | Type | Kind | Resolution / Vocabulary |
| --- | --- | --- | --- |
| `category` | string array | none | Written as an empty array. |
| `events` | wikilink array | relational | Accession-only, populated from `Event.timeline`. |
| `date-start` / `date-end` | date | date picker (`YYYY-MM-DD`) | Same shape as `Event`; describes the Timeline's own span. |

Subject-tracing uses `related`.

## 7. Relational Connections — Curator-Entered Fields
---

```mermaid
graph LR
    Person -->|allies, lenient| Person
    Person -->|rivals, lenient| Person
    Person -->|part-of, STRICT| Organization
    Person -->|part-of, STRICT| BeliefSystem
    Organization -->|part-of, STRICT| Organization
    Organization -->|part-of, STRICT| BeliefSystem
    BeliefSystem -->|part-of, STRICT| Organization
    BeliefSystem -->|part-of, STRICT| BeliefSystem

    Organization -->|founder, lenient| Person
    Organization -->|founder, lenient| Organization
    Organization -->|founder, lenient| BeliefSystem
    BeliefSystem -->|founder, lenient| Person
    BeliefSystem -->|founder, lenient| Organization
    BeliefSystem -->|founder, lenient| BeliefSystem

    Event -->|participants, lenient| Person
    Event -->|participants, lenient| Organization
    Event -->|places, lenient| Place
    Event -->|timeline, lenient| Timeline

    Artifact -->|possessor, lenient| Person
    Artifact -->|possessor, lenient| Organization
    Person -->|possessions, lenient| Artifact
    Organization -->|possessions, lenient| Artifact
    Artifact -.->|"origin (mixed)"| Person
    Artifact -.->|"origin (mixed)"| Place
    Artifact -.->|"origin (mixed)"| Organization

    BeliefSystem -.->|"region (mixed)"| Place
```

`membership`/`founded`/`events` do not appear here — all three are Accession-only. `former-possessors` is filled only by the ownership claim. See §8.

## 8. Accession
---

Each class declares its rules with the rulebook's builders, and the engine applies them. [[Mechanician SPEC]] §4.2 is the source for the rules, and [[Accession Specification]] for their behavior.

| Rule id | Declared by | Pushes into | Target field | Strictness |
| --- | --- | --- | --- | --- |
| `part-of:membership` | `Constituent` | `organization`, `belief-system` | `membership` | Strict |
| `allies:allies` | `Person` | `person` | `allies` | Lenient — reciprocal |
| `rivals:rivals` | `Person` | `person` | `rivals` | Lenient — reciprocal |
| `participants:events` | `Event` | `person`, `organization` | `events` | Lenient |
| `timeline:events` | `Event` | `timeline` | `events` | Lenient |
| `possessor:possessions` | `Artifact` | `person`, `organization` | `possessions` | Lenient |
| `founder:founded` | `Organization`, `Belief-System` | `person`, `organization`, `belief-system` | `founded` | Lenient |
| `possessions:possessor` | `Person`, `Organization` | `artifact` | `possessor` | Lenient — ownership claim |

Every rule pushes a link to the new note. The ownership claim writes a single link, removes the artifact from the previous holder's `possessions`, and records that holder in `former-possessors`. All other rules append to a list.

```mermaid
graph LR
    subgraph "Curator-Entered"
        PF["part-of"]
        AR["allies / rivals (new Person)"]
        EP["Event.participants"]
        ET["Event.timeline"]
        AP["Artifact.possessor"]
        OF["founder"]
        PS["possessions (new Person / Organization)"]
    end
    subgraph "Accession push"
        PF -.->|strict| MEM["membership"]
        AR -.->|lenient, reciprocal| AR2["target Person's allies/rivals"]
        EP -.->|lenient| EV["Person/Organization.events"]
        ET -.->|lenient| TE["Timeline.events"]
        AP -.->|lenient| POS["Person/Organization.possessions"]
        OF -.->|lenient| FD["Person/Organization/BeliefSystem.founded"]
        PS -.->|lenient, transfer| OWN["Artifact.possessor"]
    end
```

A lenient rule drops a link that names no note from the created note and raises a Notice. A push that names a note already listed changes nothing. A failed push is reported and does not stop creation.

## 9. Open Items
---

Mirrors [[Entity.js Specification]] §9.

- Table columns beyond the minimal form, until notes exist.

## 10. Change Log
---

| Date | Change |
| --- | --- |
| 2026-12-29 | Set table columns, narrowed the `events` counterpart to `Timeline`, gave `Organization` a listed vocabulary, and made the `BeliefSystem` sub-axes pick-one. |
| 2026-12-29 | Aligned with [[Entity.js Specification]] and Mechanician: single-link `possessor`, added `former-possessors`, curator-entered `possessions`, and §8 rewritten around the rulebook's builders and the engine. |
| 2026-10-22 | Realigned to [[Entity.js Specification]] as of this date. Added `aliases` to `Entity` and removed it from `Person`. `source` is lenient on the core leaves (§3). Added `class` values (§2) and frontmatter order (§6). Marked the `Person`/`Place`/`Artifact` category selections optional, `Organization.category` as an open-ended suggest-backed list, and `Timeline.category` as an empty array. Date fields are date pickers; `Event.date-start` is always written but may be empty. Rewrote the dashboard and accessory description in §4: the `affiliations` table, Table A and Table B, and the accessory content by leaf. Added the Accession resolver and logging note to §8. Cleared §9. |
| 2026-10-11 | Realigned to [[Entity.js Specification]] as of this date. Replaced every "Cascade-only" with "Accession-only" (legend, §5, §6.7, §7, §8). Corrected `source`'s resolution note (§3 table and diagram) to module-defined, per Spec §1. `Person.category` finalized as pick-one `real`/`fictional` (§6.1); `Belief-System`'s domain marked required (§6.3). Cleared §9 — both remaining open items closed in the specification. |
| 2026-09-12 | Resolved the "Accession-shaped but not formally Accession" open item, mirroring [[Entity.js Specification]]'s own §5/§10/§11 update: renamed §8 from "Cross-Object Relational Population" to "Accession"; removed the corresponding open item from §9 and renumbered the remaining three. |
| 2026-08-28 | Initial schema document. |
| 2026-08-31 | Full rebuild to align with the finalized [[Entity.js Specification]]. Removed all `LibraryEntity`/`CreativeEntity`/module-branch content — out of scope for both documents now. Corrected the hierarchy diagram (`Constituent` is a single real shared class, not two module-specific realizations with no shared file). Corrected `part-of`/`membership` direction throughout (§7/§8) to match the specification's resolved design. Added `founder`/`founded`, `possessor`/`possessions`, `alignment-ethics`/`alignment-morality`; removed the deprecated `ally.`/`rival.`/`subject.` namespace pattern and the retired `era` field. Added the `getBody()` five-method composition diagram (§4). Replaced the prior open-items list with the five items now tracked in the specification's own §10. |