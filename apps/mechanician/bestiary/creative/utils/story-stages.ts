/** @file Reads a story's stages from its manuscript links. */

/**
 * Returns the stages of a story, in frontmatter order: every key whose value is
 * a wikilink to a note of the same name.
 * @param frontmatter The story note's frontmatter.
 * @returns The stages.
 */
export function getStoryStages(frontmatter: Record<string, unknown>): string[] {
	return Object.entries(frontmatter)
		.filter(([key, value]) => typeof value === 'string'
			&& value.startsWith('[[')
			&& value.endsWith(']]')
			&& value.slice(2, -2).split('|')[0]?.split('/').pop() === key)
		.map(([key]) => key);
}