/** @file The note of a story project. */
import type { App } from 'obsidian';
import type {
	FieldLayoutEntry,
	FrontmatterValue,
	StoryOptions
} from '@lvnacy/mechanician-pact';
import { markSections } from '../utils/dashboard-regions';
import { getStagePipeline } from '../utils/manuscript-pipelines';
import { toStoryTag } from '../utils/story-tag';
import { BaseClass } from '../../core/assets/BaseClass';
import { EDITORIAL_STATUS_VALUES, SERIAL_STATUS_VALUES } from '../../../types';

/**
 * Story project note. Carries story metadata and lifecycle, links one
 * manuscript note per stage, and supplies the dashboard body.
 */
export class Story extends BaseClass {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'story';

	readonly appleBooks: string;
	readonly barnesNoble: string;
	readonly bookBlurb: string;
	readonly cover: string;
	readonly coverAltText: string;
	readonly cycle: string;
	readonly editorialStatus: string;
	readonly envoyProject: string;
	readonly epub: string;
	readonly gitRepoUrl: string;
	readonly pdf: string;
	readonly stage: string;
	readonly storyStatus: string;
	readonly title: string;
	readonly titleAbbv: string;
	readonly manuscriptLinks: Record<string, string>;
	readonly published: boolean;
	private readonly stages: string[] | undefined;
	readonly vaultMembership: string[];

	/**
	 * Stores the story fields.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: StoryOptions) {
		super(app, options);
		this.appleBooks = options.appleBooks ?? '';
		this.barnesNoble = options.barnesNoble ?? '';
		this.bookBlurb = options.bookBlurb ?? '';
		this.cover = options.cover ?? '';
		this.coverAltText = options.coverAltText ?? '';
		this.cycle = options.cycle ?? '';
		this.editorialStatus = options.editorialStatus ?? '';
		this.envoyProject = options.envoyProject ?? '';
		this.epub = options.epub ?? '';
		this.gitRepoUrl = options.gitRepoUrl ?? '';
		this.pdf = options.pdf ?? '';
		this.storyStatus = options.storyStatus ?? '';
		this.titleAbbv = options.titleAbbv ?? '';
		this.manuscriptLinks = options.manuscriptLinks ?? {};
		this.published = options.published ?? false;
		this.stages = options.stages;
		this.title = options.title ?? this.filename;
		this.vaultMembership = options.vaultMembership ?? [];
		const [first = ''] = this.pipeline;
		this.stage = options.stage === '' ? first : options.stage ?? first;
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
			{ key: 'cycle' },
			{ key: 'title' },
			{ key: 'title-abbv' },
			{ key: 'sort-title' },
			{ key: 'git-repo-url' },
			{ key: 'vault-membership' },
			{ key: 'created' },
			{ key: 'modified' },
			{ key: 'story-status' },
			{ key: 'stage' },
			{ key: 'editorial-status' },
			{ slot: 'manuscript-links' },
			{ key: 'envoy-project' },
			{ key: 'published' },
			{ key: 'apple-books' },
			{ key: 'barnes-noble' },
			{ key: 'cover' },
			{ key: 'cover-alt-text' },
			{ key: 'book-blurb' },
			{ key: 'pdf' },
			{ key: 'epub' },
			{ key: 'sorting-spec' },
			{ key: 'tags' }
		];
	}

	/** The story's stages, or else those of its length/form. */
	get pipeline(): string[] {
		return this.stages ?? getStagePipeline(this.category[0] ?? '');
	}

	/** The title without a leading article. */
	get sortTitle(): string {
		return this.title.replace(/^(?:the|a|an)\s+(?=\S)/i, '');
	}

	/** The vault tag scoping the story's notes. */
	get storyTag(): string {
		return toStoryTag(this.title);
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		if (this.pipeline.includes(key)) {
			const basename = this.manuscriptLinks[key];
			return basename ? `[[${ basename }]]` : '';
		}
		switch (key) {
			case 'apple-books':
				return this.appleBooks;
			case 'barnes-noble':
				return this.barnesNoble;
			case 'book-blurb':
				return this.bookBlurb;
			case 'cover':
				return this.cover;
			case 'cover-alt-text':
				return this.coverAltText;
			case 'cycle':
				return this.cycle;
			case 'editorial-status':
				return this.editorialStatus;
			case 'envoy-project':
				return this.envoyProject;
			case 'epub':
				return this.epub;
			case 'git-repo-url':
				return this.gitRepoUrl;
			case 'pdf':
				return this.pdf;
			case 'published':
				return this.published;
			case 'sort-title':
				return this.sortTitle;
			case 'stage':
				return this.stage;
			case 'story-status':
				return this.storyStatus;
			case 'title':
				return this.title;
			case 'title-abbv':
				return this.titleAbbv;
			case 'vault-membership':
				return this.vaultMembership;
			case 'sorting-spec':
				return buildSortingSpec(this.pipeline, this.storyTag);
			case 'tags':
				return Array.from(new Set([this.storyTag, ...this.tags]));
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the story dashboard and project documentation.
	 * @returns The body.
	 */
	override getBody(): string {
		return markSections(buildStoryDashboard({
			title: this.title,
			storyTag: this.storyTag,
			pipeline: this.pipeline
		}));
	}
}

/**
 * Returns a lineage table for each pair of consecutive stages.
 * @param pipeline The stages.
 * @param storyTag The story tag.
 * @returns The tables.
 */
function buildLineageTables(
	pipeline: string[],
	storyTag: string
): string {
	return pipeline.slice(1).map((stage, index) => `#### ${ pipeline[index] } → ${ stage }
\`\`\`dataview
TABLE WITHOUT ID
	source as "${ pipeline[index] } Scene",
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
\`\`\``).join('\n\n');
}

/**
 * Returns the sorting specification of the story folder.
 * @param pipeline The stages.
 * @param storyTag The story tag.
 * @returns The specification.
 */
function buildSortingSpec(
	pipeline: string[],
	storyTag: string
): string {
	return [
		...pipeline,
		'%',
		'images',
		'ARCHIVE',
		storyTag
	].join('\n');
}

/**
 * Returns the dashboard queries and project documentation.
 * @param params The title, story tag, and stages.
 * @returns The body.
 */
function buildStoryDashboard({ storyTag, pipeline }: {
	title: string;
	storyTag: string;
	pipeline: string[];
}): string {
	return `# contents

\`\`\`toc
\`\`\`

# progress dashboard

## stage completion

**Stage Completion Status:**
\`\`\`dataviewjs
const { getStoryStages } = app.plugins.plugins['mechanician'].api.v1.creative;
const stages = getStoryStages(dv.current().file.frontmatter);
const allScenes = dv.pages("#${ storyTag }").where(p => \`\${ p.class }\`.includes("scene"));

// serial-draft scenes carry serial-status; every other stage carries
// editorial-status. A vocabulary's done value drives the completion percentage.
const STATUS_BY_STAGE = {
	'serial-draft': { values: [${ formatValueList(SERIAL_STATUS_VALUES) }], done: 'published' },
};
const DEFAULT_STATUS = { values: [${ formatValueList(EDITORIAL_STATUS_VALUES) }], done: 'complete' };

for (let stage of stages) {
	const scenes = allScenes.where(p => \`\${ p.stage }\`.includes(stage));
	const total = scenes.length;
	const { values, done } = STATUS_BY_STAGE[stage] ?? DEFAULT_STATUS;
	const statusOf = (p) => stage === 'serial-draft' ? p["serial-status"] : p["editorial-status"];
	const counts = values.map((v) => scenes.where(p => statusOf(p) === v).length);
	const doneCount = counts[values.indexOf(done)];
	const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;
	const breakdown = values.filter((v) => v !== done).map((v) => \`\${ counts[values.indexOf(v)] } \${ v }\`).join(' | ');
	dv.paragraph(\`**\${ stage }**: \${doneCount}/\${total} \${done} (\${percent}%) | \${breakdown}\`);
}
\`\`\`

## word count

> [!info] Word count requires the [Novel Word Count](https://github.com/isaaclyman/novel-word-count-obsidian) plugin or equivalent. Alternatively, track manually using the field below in each scene's frontmatter: \`word-count: [n]\`

**Word Count by Stage:**
\`\`\`dataviewjs
const allScenes = dv.pages("#${ storyTag }").where(p => \`\${ p.class }\`.includes("scene"));
const { getStoryStages } = app.plugins.plugins['mechanician'].api.v1.creative;
const stages = getStoryStages(dv.current().file.frontmatter);

for (let stage of stages) {
	const scenes = allScenes.where(p => \`\${ p.stage }\`.includes(stage));
	if (scenes.length === 0) continue;
	const total = scenes
		.map(p => p["word-count"] ?? 0)
		.array()
		.reduce((a, b) => a + b, 0);
	dv.paragraph(\`**\${ stage }**: \${total.toLocaleString()} words across \${scenes.length} scene(s)\`);
}
\`\`\`

## scene status by stage

**All Scenes Across Stages:**
\`\`\`dataview
TABLE WITHOUT ID
	file.link as Scene,
	chapter as Ch,
	stage as Stage,
	default(editorial-status, serial-status) as Status,
	word-count as Words,
	modified as "Last Edit"
FROM
	#${ storyTag }
WHERE
	contains(class, "scene")
SORT
	stage asc, chapter asc
\`\`\`

## scene lineage

### cross-stage lineage

${ buildLineageTables(pipeline, storyTag) }

## recent activity

**Recently Modified Scenes:**
\`\`\`dataview
TABLE WITHOUT ID
	file.link as Scene,
	stage as Stage,
	chapter as "Ch",
	default(editorial-status, serial-status) as Status,
	modified as "Last Modified"
FROM
	#${ storyTag }
WHERE
	contains(class, "scene")
SORT
	modified DESC
LIMIT 10
\`\`\`

## unresolved editorial notes

**Scenes Needing Attention:**
${ buildUnresolvedTable(pipeline, storyTag) }

## inline comments

\`\`\`dataviewjs
const { getStoryStages } = app.plugins.plugins['mechanician'].api.v1.creative;
const commentStages = getStoryStages(dv.current().file.frontmatter).slice(0, -1);
const pages = dv.pages("#${ storyTag }")
	.where(p => \`\${p.class}\`.includes("scene"))
	.where(p => commentStages.some((stage) => \`\${p.stage}\`.includes(stage)));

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
		results.push([page.file.link, page.stage, author, comment]);
	}
}

if (results.length === 0) {
	dv.paragraph("✓ No inline comments.");
} else {
	dv.table(["Scene", "Stage", "Author", "Comment"], results);
}
\`\`\`
`;
}

/**
 * Returns the table of scenes under revision in the stages between the first
 * and the last.
 * @param pipeline The stages.
 * @param storyTag The story tag.
 * @returns The table.
 */
function buildUnresolvedTable(
	pipeline: string[],
	storyTag: string
): string {
	const stages = pipeline
		.slice(1, -1)
		.map((stage) => `contains(stage, "${ stage }")`)
		.join(' OR\n\t\t');
	return `\`\`\`dataview
TABLE WITHOUT ID
	file.link as Scene,
	stage as Stage,
	default(editorial-status, serial-status) as Status
FROM
	#${ storyTag }
WHERE
	contains(class, "scene") AND
	(
		${ stages }
	) AND
	contains(default(editorial-status, serial-status), "revision")
SORT
	stage ASC, chapter ASC
\`\`\``;
}

/**
 * Returns values formatted as the contents of a JavaScript array.
 * @param values The values.
 * @returns The text.
 */
function formatValueList(values: string[]): string {
	return values.map((value) => `'${ value }'`).join(', ');
}