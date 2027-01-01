Rules for code in plugins built from this template. `eslint` covers what Obsidian requires of plugins; this guide covers the rest.

## Layout

```
main.ts                 lifecycle only: loads settings, starts the runtime
src/
  runtime.ts            the single wiring point
  types.ts              every exported type and interface
  commands/             one file per command
  obsidian/             thin Obsidian-facing adapters: views, menus, watchers, sources
  <feature>/            one folder per feature
  settings/             store, defaults, normalization
  test/                 shared test helpers
  jigs/                general helpers
```

- `main.ts` holds the plugin class, its settings, and `onload()` calling `startRuntime()`. Nothing else.
- `runtime.ts` is the only place that registers events, views, menus and commands.
- A module belongs in the folder of its feature.

## File names

- PascalCase for modules exporting a class.
- kebab-case for every other module.

## Model and controller

A feature with state or behavior that reacts to the vault or the workspace is split into three layers:

- **Model** (`model.ts`): pure functions and types. No `obsidian` import, no subscriptions, no I/O. Everything it needs comes in through arguments.
- **Controller** (`<name>-controller.ts`): owns subscriptions and actions. Everything outside the module, including the app, the vault, timers and settings, comes in through injected dependencies.
- **Adapter** (in `obsidian/`): the thin layer that implements those dependencies against the real Obsidian API and hands them to the controller. Views, status-bar items and watcher sources are adapters.

A view's DOM construction lives in its own module (`panel.ts`) and is driven by the controller.

Logic does not register anything. Registration happens in `runtime.ts`, which builds the adapters, passes them to the controllers, and registers the results.

## Comments

Comments describe the current behavior or contract of the module, class, or function they precede, and nothing else. Do not include decision history, rationale, alternatives considered, or any other process narration. That belongs in separate spec or implementation docs, not in code comments.

Every file begins with a `/** @file ... */` banner of one sentence saying what the module holds. Test files say what they test.

Every function has JSDoc with a one-sentence description, `@param` for each parameter, and `@returns` when it returns a value.

## One class per file

Hard rule: each file contains exactly one class. No exceptions.
_Enforced by the linter_ 

## Ordering within a file

In general, modules are organized as follows, from top to bottom: _@file_ banner, imports, private declared constants and variables, private types, private interfaces, class, functions. In detail:

**Class files:**

1. `@file` banner and imports.
2. The class definition, at the top of the file.
3. Supporting functions below it, alphabetized.
4. Within the class: if it has enough methods that grouping helps, methods are organized into categories (defined per class, as needed), alphabetized within each category. Otherwise methods are alphabetized top to bottom.

**Command files:**

1. `@file` banner and imports.
2. Constants.
3. `buildInvokeCommand`, at the top of the functions.
4. Supporting functions below it, alphabetized.

Each command file exports `buildInvokeCommand` and returns a `Command`. It never calls `addCommand`. Per the [[Mechanician SPEC]], commands are registered through each module's `register.ts`, wired up via `runtime.ts`. Context menu items follow the same path: a menu file exports `buildMenuEntry`, and `register.ts` imports it directly and returns the entry. Core registers the one Mechanician submenu that holds them all.

**Plain utility modules** (no class, not a command file):

1. `@file` banner and imports.
2. Constants.
3. All functions alphabetized, top to bottom.

If a module grows large enough to warrant organization but not large enough to split, functions may be grouped into categories, alphabetized within each category, the same way as class methods.

**Constants:** alphabetized, unless one depends on another. A dependency is declared first, because constants are not hoisted.

## Import order

1. `obsidian`
2. `@lvnacy/mechanician-pact`
3. External modules, by importance: `react`, then `vitest`, then the rest.
4. Same-directory modules, alphabetized.
5. Other-directory modules, alphabetized.
6. Settings.
7. Utilities.
8. Types.

## Types and interfaces

If a type or interface is exported, it lives in `types.ts`. If `types.ts` becomes unwieldy, it becomes `types/` with members organized into modules by purpose and re-exported from a barrel, `index.ts`. No exceptions.

## List-breaking

Any list of more than two items is broken up, one item per line. This applies to function signatures, function calls, arrays, objects, imports, exports, and any other enumerated list.

_Enforced by the linter, with one caveat: leniency. The linter will allow two-item lists to share a line, or be broken up. This is by design:_

1. Lists in imports are always broken up.
2. Lines of code exceeding 100 characters where a list of two exists, the list is broken up.

## Parameters

Avoid positional arguments wherever possible. Pass an options object.

## Formatting

- Spaces inside braces: `{ foo }`, not `{foo}`.
- Semicolons.
- Command names and menu titles use sentence case.
- Where the code already has a convention, follow it.

## Tests

Tests are co-located. The model is tested with plain inputs. The controller is tested with fake dependencies. Adapters get thin tests against `obsidian-test-mocks`.