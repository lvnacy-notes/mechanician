/** @file The base class of a module's archive notes. */
import type { App } from 'obsidian';
import type { CategoryGroup } from '@lvnacy/mechanician-pact';
import type {
	ArchiveCheck,
	ArchiveInstance,
	ArchiveOptions,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { BaseClass } from '../assets/BaseClass';

/**
 * Base class of a module's archive notes. An `overview` note gets a dashboard
 * body built from the checks a subclass supplies.
 */
export class Archive extends BaseClass implements ArchiveInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'archive';

	readonly moduleTag: string;

	/**
	 * Stores the app, the note's options, and the module tag.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: ArchiveOptions) {
		super(app, options);
		this.moduleTag = options.moduleTag ?? '';
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns One group of stackable values.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [{
			values: [
				'specification',
				'overview',
				'documentation',
				'changelog'
			]
		}];
	}

	/**
	 * Returns a layout key's value, with the module tag merged into `tags`.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		if (key === 'tags' && this.moduleTag) {
			return Array.from(new Set([this.moduleTag, ...this.tags]));
		}
		return super.fieldValue(key);
	}

	/**
	 * Returns the overview body when `category` includes `overview`.
	 * @returns The body, or `''`.
	 */
	override getBody(): string {
		if (!this.category.includes('overview')) {
			return '';
		}

		const integrity = renderChecksSection(this.integritySectionTitle(), this.integrityChecks());
		const snapshot = renderChecksSection(this.snapshotSectionTitle(), this.snapshotChecks());

		return `# contents

\`\`\`toc
\`\`\`

${ integrity }${ snapshot }# changelog

Changelog entries are generated and managed by Archivist -- run \`archivist changelog\` from within this module's folder, or the appropriate module-type command otherwise. See Archivist's own documentation for its schema and conventions; this note doesn't prescribe or validate changelog structure.
`;
	}

	/**
	 * Returns the checks of the integrity section. Empty by default.
	 * @returns The checks.
	 */
	integrityChecks(): ArchiveCheck[] {
		return [];
	}

	/**
	 * Returns the heading of the integrity section.
	 * @returns The heading.
	 */
	integritySectionTitle(): string {
		return 'archive integrity';
	}

	/**
	 * Returns the checks of the snapshot section. Empty by default.
	 * @returns The checks.
	 */
	snapshotChecks(): ArchiveCheck[] {
		return [];
	}

	/**
	 * Returns the heading of the snapshot section, or `null` to omit it.
	 * @returns The heading, or `null`.
	 */
	snapshotSectionTitle(): string | null {
		return null;
	}
}

/**
 * Renders a section of DataviewJS checks.
 * @param title The section heading.
 * @param checks The checks.
 * @returns The section, or `''` without a title or checks.
 */
function renderChecksSection(
	title: string | null,
	checks: ArchiveCheck[]
): string {
	if (!title || checks.length === 0) {
		return '';
	}

	const blocks = checks
		.map(({ label, script }) => `## ${ label }\n\n\`\`\`dataviewjs\n${ script }\n\`\`\`\n`)
		.join('\n');

	return `# ${ title }\n\n${ blocks }\n`;
}