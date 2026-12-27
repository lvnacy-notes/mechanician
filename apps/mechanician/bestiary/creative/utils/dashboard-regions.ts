/** @file Marks generated dashboard sections and rebuilds them in place. */

/**
 * Wraps each level-one and level-two section of a body in its own markers.
 * Headings inside code fences do not start a section.
 * @param body The generated body.
 * @returns The marked body.
 */
export function markSections(body: string): string {
	const sections: { name: string; lines: string[] }[] = [];
	let fenced = false;
	for (const line of body.trim().split('\n')) {
		const heading = fenced ? null : /^##? (.+)$/.exec(line);
		if (heading || sections.length === 0) {
			const name = (heading?.[1] ?? 'preamble').toLowerCase().replace(/[^a-z0-9]+/g, '-');
			sections.push({ name, lines: [] });
		}
		if (line.startsWith('```')) {
			fenced = !fenced;
		}
		sections[sections.length - 1]?.lines.push(line);
	}
	return sections
		.map(({ name, lines }) => {
			const text = lines.join('\n').trim();
			return `%% mechanician:${ name } %%\n${ text }\n%% /mechanician:${ name } %%`;
		})
		.join('\n\n');
}

/**
 * Replaces each marked section of a note with its freshly built counterpart,
 * and appends the sections the note lacks. Text outside markers is kept.
 * @param content The note content.
 * @param fresh The freshly built, marked body.
 * @returns The new content.
 */
export function replaceSections(
	content: string,
	fresh: string
): string {
	let result = content;
	const missing: string[] = [];
	const sections = /%% mechanician:([\w-]+) %%[\s\S]*?%% \/mechanician:\1 %%/g;
	for (const [section, name = ''] of fresh.matchAll(sections)) {
		const current = new RegExp(`%% mechanician:${ name } %%[\\s\\S]*?%% /mechanician:${ name } %%`);
		if (current.test(result)) {
			result = result.replace(current, () => section);
		} else {
			missing.push(section);
		}
	}
	return missing.length === 0
		? result
		: `${ result.trimEnd() }\n\n${ missing.join('\n\n') }\n`;
}