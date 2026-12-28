/** @file The note of one scene. */
import type { App } from 'obsidian';
import type {
	FieldLayoutEntry,
	FrontmatterValue,
	SceneOptions
} from '@lvnacy/mechanician-pact';
import { statusFieldFor } from '../utils/status-values';
import { BaseClass } from '../../core/assets/BaseClass';
import {
	EDITORIAL_STATUS_VALUES,
	SERIAL_STAGE,
	SERIAL_STATUS_VALUES
} from '../../../types';

/**
 * Scene note. Carries a manuscript stage, a stage-dependent status, a chapter,
 * and context.
 */
export class Scene extends BaseClass {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'scene';

	readonly chapter: string;
	readonly editorialStatus: string;
	readonly stage: string;

	/**
	 * Stores the scene fields.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: SceneOptions) {
		super(app, options);
		this.chapter = options.chapter ?? '';
		this.editorialStatus = options.editorialStatus ?? '';
		this.stage = options.stage ?? '';
	}

	/**
	 * Returns the frontmatter order.
	 * @returns The layout.
	 */
	static override fieldLayout(): FieldLayoutEntry[] {
		return [
			{ key: 'class' },
			{ key: 'category' },
			{ key: 'affiliations' },
			{ key: 'created' },
			{ key: 'modified' },
			{ key: 'stage' },
			{ slot: 'status' },
			{ key: 'chapter' },
			{ key: 'context' },
			{ key: 'tags' }
		];
	}

	/** The frontmatter key of the status field. */
	get statusFieldKey(): string {
		return statusFieldFor(this.stage);
	}

	/** The valid values of the status field. */
	get statusValues(): string[] {
		return this.stage === SERIAL_STAGE ? SERIAL_STATUS_VALUES : EDITORIAL_STATUS_VALUES;
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'chapter':
				return this.chapter;
			case 'stage':
				return this.stage;
			case this.statusFieldKey:
				return this.editorialStatus;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the comment dashboard, the writing area, and the status
	 * reference.
	 * @returns The body.
	 */
	override getBody(): string {
		return `## comments
---
\`\`\`dataviewjs
const file = app.vault.getAbstractFileByPath(dv.current().file.path);
const content = await app.vault.read(file);

const openFence = content.indexOf("\`\`\`dataviewjs");
const closeFence = content.indexOf("\`\`\`", openFence + 13);
const scanned = content.slice(closeFence + 3);

const lineOffset = content.substring(0, closeFence + 3).split("\\n").length - 1;
const lines = scanned.split("\\n");

function lineOf(str, index) {
	return str.substring(0, index).split("\\n").length;
}

function nearestHeading(lines, fromLine) {
	for (let i = fromLine; i >= 0; i--) {
		if (/^#{1,6}\\s/.test(lines[i])) {
			return lines[i].replace(/^#+\\s*/, "").trim();
		}
	}
	return "—";
}

const open = "<" + "!--";
const close = "--" + ">";
const commentRegex = new RegExp(open + "([\\\\s\\\\S]*?)" + close, "g");

const results = [];
for (const match of scanned.matchAll(commentRegex)) {
	const line = lineOf(scanned, match.index) - 1;
	results.push([
		line + 1 + lineOffset,
	    nearestHeading(lines, line),
	    match[1].trim()
	]);
}

if (results.length === 0) {
	dv.paragraph("✓ No comments found.");
} else {
	dv.table(["Line", "Section", "Comment"], results);
}
\`\`\`
## text
---



## reference
---
\`\`\`
${ this.statusFieldKey }
----------------
${ this.statusValues.join(' | ') }
\`\`\``;
	}
}