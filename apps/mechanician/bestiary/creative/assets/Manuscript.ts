/** @file The note of one manuscript stage of a story. */
import type { App } from 'obsidian';
import type {
	FieldLayoutEntry,
	FrontmatterValue,
	LongformConfig,
	ManuscriptOptions
} from '@lvnacy/mechanician-pact';
import { markSections } from '../utils/dashboard-regions';
import { statusFieldFor } from '../utils/status-values';
import { BaseClass } from '../../core/assets/BaseClass';

/** Orders the scenes in the stage folder by `chapter`. */
const SCENE_SORTING_SPEC = '< a-z by-metadata: chapter\n';

/**
 * Manuscript note for one stage of a story. Carries the stage, its status, the
 * Longform configuration, and a scene sorting specification.
 */
export class Manuscript extends BaseClass {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'manuscript';

	readonly editorialStatus: string;
	readonly longform: LongformConfig;
	readonly priorStage: string | null;
	readonly stage: string;
	readonly storyTag: string;

	/**
	 * Stores the manuscript fields and builds the Longform configuration.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: ManuscriptOptions) {
		super(app, options);
		this.editorialStatus = options.editorialStatus ?? '';
		this.priorStage = options.priorStage ?? null;
		this.stage = options.stage ?? '';
		this.storyTag = options.storyTag ?? '';
		this.longform = {
			format: options.format ?? 'scenes',
			title: options.title ?? '',
			draftTitle: options.draftTitle ?? this.stage,
			workflow: options.workflow ?? 'Default Workflow',
			sceneFolder: options.sceneFolder ?? '/',
			sceneTemplate: options.sceneTemplate ?? '',
			scenes: options.scenes ?? []
		};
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
			{ key: 'longform' },
			{ key: 'context' },
			{ key: 'sorting-spec' },
			{ key: 'tags' }
		];
	}

	/** The frontmatter key of the status field. */
	get statusFieldKey(): string {
		return statusFieldFor(this.stage);
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'longform':
				return { ...this.longform };
			case 'sorting-spec':
				return SCENE_SORTING_SPEC;
			case 'stage':
				return this.stage;
			case 'tags':
				return this.storyTag
					? Array.from(new Set([this.storyTag, ...this.tags]))
					: this.tags;
			case this.statusFieldKey:
				return this.editorialStatus;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the editorial dashboard of this stage.
	 * @returns The body.
	 */
	override getBody(): string {
		return markSections(buildManuscriptDashboard({
			stage: this.stage,
			priorStage: this.priorStage,
			storyTag: this.storyTag
		}));
	}
}

/**
 * Returns the dashboard body, scoped to one stage of one story.
 * @param params The stage, the prior stage, and the story tag.
 * @returns The body.
 */
function buildManuscriptDashboard({
	stage,
	priorStage,
	storyTag
}: {
	stage: string;
	priorStage: string | null;
	storyTag: string;
}): string {
	const statusField = statusFieldFor(stage);

	const lineageSection = priorStage
		? `\n\n\n### cross-stage lineage: ${ priorStage } → ${ stage }
\`\`\`dataview
TABLE WITHOUT ID
	source as "${ priorStage } Scene",
	rows.file.link as "${ stage } Scenes"
FROM
	#${ storyTag }
WHERE
	contains(class, "scene") AND
	contains(stage, "${ stage }") AND
	context
FLATTEN
	context as source
GROUP BY
	source
SORT
	source ASC
\`\`\``
		: '';

	return `# contents

\`\`\`toc
\`\`\`

# ${ stage } editorial dashboard
Tracking ${ stage } workflow, scene metadata integrity, and readiness for stage advancement.

## inline comments

\`\`\`dataviewjs
const pages = dv.pages("#${ storyTag }")
	.where(p => \`\${p.class}\`.includes("scene"))
	.where(p => \`\${p.stage}\`.includes("${ stage }"));

const results = [];
for (const page of pages) {
	const file = app.vault.getAbstractFileByPath(page.file.path);
	if (!file) continue;
	const content = await app.vault.read(file);
	if (!content) continue;
	const matches = [...content.matchAll(/<!--\\s*([\\s\\S]*?)-->/g)];
	for (const match of matches) {
		const raw = match[1].trim();
		const named = raw.match(/^([A-Za-z][\\w'-]*)\\s*:\\s*([\\s\\S]*)$/);
		const author = named ? named[1] : "author";
		const comment = (named ? named[2] : raw).trim();
		results.push([page.file.link, author, comment]);
	}
}

if (results.length === 0) {
	dv.paragraph("✓ No inline comments.");
} else {
	dv.table(["Scene", "Author", "Comment"], results);
}
\`\`\`

## scene metadata management
Validates that all draft scenes have required metadata fields: stage, ${ statusField }, chapter, and context.

### incomplete metadata
\`\`\`dataviewjs
const stageScenes = dv.pages('#${ storyTag }')
	.where(p => p.class === "scene")
	.where(p => p.stage === "${ stage }");

const statusField = "${ statusField }";
	const stageIncomplete = [];

for (const scene of stageScenes) {
	const hasStage = scene.stage !== undefined && scene.stage !== null;
	const hasStatus = scene[statusField] !== undefined && scene[statusField] !== null;
	const hasChapter = scene.chapter !== undefined && scene.chapter !== null;
	const hasContext = scene.context !== undefined && scene.context !== null;

	if (!(hasStage && hasStatus && hasChapter && hasContext)) {
		const missing = [];
		if (!hasStage) missing.push("stage");
		if (!hasStatus) missing.push(statusField);
		if (!hasChapter) missing.push("chapter");
		if (!hasContext) missing.push("context");

		stageIncomplete.push({
			link: scene.file.link,
			missing: missing.join(", ")
		});
	}
}

if (stageIncomplete.length === 0) {
	dv.paragraph("All ${ stage } scenes have complete metadata.");
} else {
	dv.table(
		["Scene", "Missing Fields"],
		stageIncomplete.map(s => [s.link, s.missing])
	);
}
\`\`\`

### ${ stage } scene metadata completeness
\`\`\`dataviewjs
const stageScenes = dv.pages('#${ storyTag }')
	.where(p => p.class === "scene")
	.where(p => p.stage === "${ stage }");

let complete = 0;
let incomplete = 0;

for (const scene of stageScenes) {
	const hasStage = scene.stage !== undefined && scene.stage !== null;
	const hasStatus = scene[statusField] !== undefined && scene[statusField] !== null;
	const hasChapter = scene.chapter !== undefined && scene.chapter !== null;
	const hasContext = scene.context !== undefined && scene.context !== null;

	if (hasStage && hasStatus && hasChapter && hasContext) {
		complete++;
	} else {
		incomplete++;
	}
}

if (complete === 0 && incomplete === 0) {
	dv.paragraph("No ${ stage } scenes found.");
} else {
	let mermaidCode = "pie title ${ stage } scene metadata completeness\\n";
	mermaidCode += \`    "complete" : \${complete}\\n\`;
	mermaidCode += \`    "incomplete" : \${incomplete}\\n\`;
	dv.paragraph("\`\`\`mermaid\\n" + mermaidCode + "\`\`\`");
}

dv.paragraph(\`**Complete**: \${complete} | **Incomplete**: \${incomplete} | **Total**: \${complete + incomplete}\`);
\`\`\`

## status distribution
Breakdown of ${ statusField } values across all draft scenes.

\`\`\`dataviewjs
const stageScenes = dv.pages('#${ storyTag }')
	.where(p => p.class === "scene")
	.where(p => p.stage === "${ stage }");

const statusField = "${ statusField }";
	const statusCounts = {};
for (const scene of stageScenes) {
	const status = scene[statusField] || "unset";
	statusCounts[status] = (statusCounts[status] || 0) + 1;
}

const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

if (total === 0) {
	dv.paragraph("No ${ stage } scenes found.");
} else {
	let mermaidCode = "pie title ${ stage } status distribution\\n";
	for (const [status, count] of Object.entries(statusCounts)) {
		mermaidCode += \`    "\${status}" : \${count}\\n\`;
	}
	dv.paragraph("\`\`\`mermaid\\n" + mermaidCode + "\`\`\`");
}
\`\`\`

## scene lineage
Tracking scenes across revision stages. The Story Spec contains the full set of tables to track scenes from their inception through the workflow. Each draft tracks its specific scene mapping from the prior revision stage.

### lineage completeness

\`\`\`dataviewjs
const stageScenes = dv.pages('#${ storyTag }')
	.where(p => p.class === "scene")
	.where(p => p.stage === "${ stage }");

const scenesByLineage = { documented: [], undocumented: [] };

for (const scene of stageScenes) {
	if (scene.context && (Array.isArray(scene.context) ? scene.context.length > 0 : true)) {
		scenesByLineage.documented.push(scene.file.link);
	} else {
		scenesByLineage.undocumented.push(scene.file.link);
	}
}

if (scenesByLineage.undocumented.length === 0) {
	dv.paragraph("✓ All ${ stage } scenes have documented lineage.");
} else {
	dv.paragraph(\`**Lineage Documented**: \${scenesByLineage.documented.length} scenes | **Lineage Pending**: \${scenesByLineage.undocumented.length} scenes\`);
}
\`\`\`${ lineageSection }`;
}