# Mechanician

## What is the Apparatus?

The Apparatus is a modular system for creative and research work. It gives notes a shared structure and vocabulary, and each module adds the tools for one kind of work.

## What is Mechanician?

Mechanician is the implementation of the Apparatus in Obsidian. It creates the notes, folders and dashboards the Apparatus describes.

> [!CAUTION]
> Mechanician works, but is still in active development. Currently, you can scaffold and manage story projects and make image reference cards. That's it. More will come, see below.

## Core

Core is the foundation the other modules build on. It provides a set of base utilities and a single command:

| Command | What it does |
| --- | --- |
| **Create image** | Creates a note for an image, from a file in the vault or an outside source. |

## Creative

Creative covers fiction, from the story as a whole down to the individual scene. It can be turned off in the plugin settings.

| Command | What it does |
| --- | --- |
| **Create story** | Sets up a story in the current folder. Inside a story, it repairs that story. |
| **Create manuscript** | Adds a manuscript stage to the current story, or repairs one. |
| **Create scene** | Creates a scene note. |
| **Create scene templates** | Creates the scene templates for the current story. |

**Create manuscript** and **Create scene templates** appear only inside a story.

**Create story** is also in a folder's context menu. There it sets up a story in that folder, or repairs the one already in it. Use it to nest a story inside another.

### Story folders

A folder is a story when it directly holds a note with both of these properties:

```yaml
class: story
container: true
```

The note can have any name. A note with `class: story` alone is just a note, so you can keep story cards anywhere.

- Add `container: true` by hand to stories that don't have it. Without it they aren't recognized.
- Remove it, or set it to `false`, when you copy a story note to use as a card.

## Dependencies

Mechanician needs Obsidian 1.13.0 or later. It doesn't require any other plugin to run, but the notes it generates use these. Without one, that part of the note won't work.

| Plugin | Used for |
| --- | --- |
| Dataview, with JavaScript queries enabled | Queries and dashboards |
| Automatic Table Of Contents | Tables of contents |
| Longform | Manuscript projects |
| Custom File Explorer sorting | The file order of stories and manuscripts |

### Templating

**Create scene templates** works with either Templater or Obsidian's core Templates plugin. Choose your template engine in Mechanician's settings before running it.

## API

There is an API, but don't build against it. It isn't ready, and breaking changes may be imminent.

## Coming later

- Enhancements to Core, for the people, places, things and events in your work
- The Library module
- A documentation site

## Why would anyone use this?

Who knows? Mechanician is a personal development plugin, made to extend functionality across many vaults. I was hand-copying scripts across vaults before. This plugin is a far more elegant solution. Maybe you'll find this useful too.

## Contributions

Code contributions aren't accepted. If you have a feature idea, open a discussion. If something is broken, open an issue.