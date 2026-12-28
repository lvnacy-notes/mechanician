/** @file The archive note of a story. */
import type { ArchiveCheck } from '@lvnacy/mechanician-pact';
import { markSections } from '../utils/dashboard-regions';
import { Archive } from '../../core/assets/Archive';

/** Archive note that supplies a story's integrity and drafts checks. */
export class StoryArchive extends Archive {
	/**
	 * Returns the archive dashboard, marked so that it can be rebuilt.
	 * @returns The body.
	 */
	override getBody(): string {
		return markSections(super.getBody());
	}

	/**
	 * Returns the story, manuscript, and scene checks.
	 * @returns The checks.
	 */
	override integrityChecks(): ArchiveCheck[] {
		const tag = this.moduleTag;
		return [
			{ label: 'story', script: storyIntegrityScript(tag) },
			{ label: 'manuscript', script: manuscriptIntegrityScript(tag) },
			{ label: 'scene', script: sceneIntegrityScript(tag) }
		];
	}

	/**
	 * Returns the snapshot checks.
	 * @returns The checks.
	 */
	override snapshotChecks(): ArchiveCheck[] {
		const tag = this.moduleTag;
		return [
			{ label: 'snapshot existence', script: snapshotExistenceScript(tag) },
			{ label: 'pre-removal validation', script: preRemovalValidationScript(tag) }
		];
	}

	/**
	 * Returns the heading of the snapshot section.
	 * @returns The heading.
	 */
	override snapshotSectionTitle(): string {
		return 'drafts';
	}
}

/**
 * Returns the DataviewJS script that reports manuscript notes missing
 * required fields.
 * @param tag The story tag the script queries.
 * @returns The script.
 */
function manuscriptIntegrityScript(tag: string): string {
	return `const manuscriptFiles = dv.pages("#${ tag }")
	.where(p => p.class === "manuscript")
	.where(p => !p.file.path.includes("ARCHIVE/DRAFTS"));

let complete = 0;
const incomplete = [];

for (const file of manuscriptFiles) {
	const longform = file.longform || {};
	const statusField = file.stage === "serial-draft" ? "serial-status" : "editorial-status";
	const hasStage = file.stage !== undefined && file.stage !== null;
	const hasStatus = file[statusField] !== undefined && file[statusField] !== null;
	const hasFormat = longform.format !== undefined && longform.format !== null;
	const hasTitle = longform.title !== undefined && longform.title !== null;
	const hasDraftTitle = longform.draftTitle !== undefined && longform.draftTitle !== null;
	const hasWorkflow = longform.workflow !== undefined && longform.workflow !== null;

	const missing = [];
	if (!hasStage) missing.push("stage");
	if (!hasStatus) missing.push(statusField);
	if (!hasFormat) missing.push("longform.format");
	if (!hasTitle) missing.push("longform.title");
	if (!hasDraftTitle) missing.push("longform.draftTitle");
	if (!hasWorkflow) missing.push("longform.workflow");

	if (missing.length === 0) {
		complete++;
	} else {
		incomplete.push({ link: file.file.link, missing: missing.join(", ") });
	}
}

dv.paragraph(\`**Manuscript**: \${complete} complete, \${incomplete.length} incomplete\`);
if (incomplete.length > 0) {
	dv.table(["File", "Missing Fields"], incomplete.map((f) => [f.link, f.missing]));
}`;
}

/**
 * Returns the DataviewJS script that reports draft snapshots missing
 * required fields.
 * @param tag The story tag the script queries.
 * @returns The script.
 */
function preRemovalValidationScript(tag: string): string {
	return `const draftFiles = dv.pages("#${ tag }")
	.where(p => p.class === "manuscript")
	.where(p => p.file.path.includes("ARCHIVE/DRAFTS"));

let complete = 0;
const incomplete = [];

for (const file of draftFiles) {
	const longform = file.longform || {};
	const statusField = file.stage === "serial-draft" ? "serial-status" : "editorial-status";
	const hasStage = file.stage !== undefined && file.stage !== null;
	const hasStatus = file[statusField] !== undefined && file[statusField] !== null;
	const hasScenes = longform.scenes && Array.isArray(longform.scenes) && longform.scenes.length > 0;

	const missing = [];
	if (!hasStage) missing.push("stage");
	if (!hasStatus) missing.push(statusField);
	if (!hasScenes) missing.push("longform.scenes");

	if (missing.length === 0) {
		complete++;
	} else {
		incomplete.push({ link: file.file.link, missing: missing.join(", ") });
	}
}

dv.paragraph(\`**Draft Snapshots**: \${complete} complete, \${incomplete.length} incomplete (\\u26a0\\ufe0f *pre-removal validation*)\`);
if (incomplete.length > 0) {
	dv.paragraph("\\u26a0\\ufe0f These drafts are incomplete and should not be removed from the workflow:");
	dv.table(["Draft", "Missing Fields"], incomplete.map((f) => [f.link, f.missing]));
} else if (complete > 0) {
	dv.paragraph("\\u2713 All draft snapshots are complete and eligible for archival.");
}`;
}

/**
 * Returns the DataviewJS script that reports scene notes missing
 * required fields.
 * @param tag The story tag the script queries.
 * @returns The script.
 */
function sceneIntegrityScript(tag: string): string {
	return `const { getStoryStages } = app.plugins.plugins['mechanician'].api.v1.creative;
const storyPage = dv.pages("#${ tag }").where(p => p.class === "story").array()[0];
const stages = storyPage ? getStoryStages(storyPage.file.frontmatter) : [];
const statusOf = (p) => p["editorial-status"] ?? p["serial-status"];

const sceneFiles = dv.pages("#${ tag }")
	.where(p => p.class === "scene")
	.where(p => stages.includes(p.stage));

for (const scene of sceneFiles) {
	const hasStage = scene.stage !== undefined && scene.stage !== null;
	const hasStatus = statusOf(scene) !== undefined && statusOf(scene) !== null;
	const hasChapter = scene.chapter !== undefined && scene.chapter !== null;
	const hasContext = scene.context !== undefined && scene.context !== null;

	const missing = [];
	if (!hasStage) missing.push("stage");
	if (!hasStatus) missing.push(scene.stage === "serial-draft" ? "serial-status" : "editorial-status");
	if (!hasChapter) missing.push("chapter");
	if (!hasContext) missing.push("context");

	if (missing.length > 0) {
		dv.paragraph(\`**Scene**: \${scene.file.link} is missing: \${missing.join(", ")}\`);
	}
}`;
}

/**
 * Returns the DataviewJS script that reports which stages have a draft
 * snapshot.
 * @param tag The story tag the script queries.
 * @returns The script.
 */
function snapshotExistenceScript(tag: string): string {
	return `const { getStoryStages } = app.plugins.plugins['mechanician'].api.v1.creative;
const storyPage = dv.pages("#${ tag }").where(p => p.class === "story").array()[0];
const stages = storyPage ? getStoryStages(storyPage.file.frontmatter) : [];
const archiveFolder = dv.current().file.folder;
const basePath = \`\${archiveFolder}/DRAFTS\`;

const results = stages.map((stage) => {
	const exists = app.vault.getAbstractFileByPath(\`\${basePath}/\${stage}\`) ? "\\u2713" : "\\u26a0\\ufe0f Missing";
	return [stage, exists];
});

dv.table(["Stage", "Snapshot Status"], results);`;
}

/**
 * Returns the DataviewJS script that reports story notes missing
 * required fields.
 * @param tag The story tag the script queries.
 * @returns The script.
 */
function storyIntegrityScript(tag: string): string {
	return `const storyFiles = dv.pages("#${ tag }").where(p => p.class === "story");

let complete = 0;
const incomplete = [];

for (const file of storyFiles) {
	const hasStoryStatus = file["story-status"] !== undefined && file["story-status"] !== null;
	const hasStage = file.stage !== undefined && file.stage !== null;
	const hasEditorialStatus = file["editorial-status"] !== undefined && file["editorial-status"] !== null;

	const missing = [];
	if (!hasStoryStatus) missing.push("story-status");
	if (!hasStage) missing.push("stage");
	if (!hasEditorialStatus) missing.push("editorial-status");

	if (missing.length === 0) {
		complete++;
	} else {
		incomplete.push({ link: file.file.link, missing: missing.join(", ") });
	}
}

dv.paragraph(\`**Story**: \${complete} complete, \${incomplete.length} incomplete\`);
if (incomplete.length > 0) {
	dv.table(["File", "Missing Fields"], incomplete.map((f) => [f.link, f.missing]));
}`;
}