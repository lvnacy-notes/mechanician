/** @file Adds what a note's frontmatter lacks, never replacing a value. */
import { isRecord } from '../frontmatter/read-frontmatter';
import { mergeOrder } from '../schema/merge-order';

/**
 * Adds missing keys and fills empty values, in layout order. Tags and sorting
 * entries are added to. Nothing already filled in is replaced.
 * @param data The frontmatter, changed in place.
 * @param desired The fields a new note would hold.
 * @returns Whether anything changed.
 */
export function repairFrontmatter(
	data: Record<string, unknown>,
	desired: Record<string, unknown>
): boolean {
	const present = Object.keys(data);
	let changed = false;
	for (const [key, value] of Object.entries(desired)) {
		const current = data[key];
		if (!(key in data)) {
			data[key] = value ?? '';
			changed = true;
		} else if (isEmpty(current) && !isEmpty(value)) {
			data[key] = value;
			changed = true;
		} else if (key === 'tags' && Array.isArray(current) && Array.isArray(value)) {
			const wanted: unknown[] = value;
			const added = wanted.filter((tag) => !current.includes(tag));
			data[key] = [...current as unknown[], ...added];
			changed ||= added.length > 0;
		} else if (key === 'sorting-spec' && typeof current === 'string' && typeof value === 'string') {
			const lines = current.split('\n').filter(Boolean);
			const wanted = value.split('\n').filter(Boolean);
			if (wanted.some((line) => !lines.includes(line))) {
				data[key] = mergeOrder({ base: wanted, preferred: lines }).join('\n');
				changed = true;
			}
		} else if (isRecord(current) && isRecord(value)) {
			changed = repairFrontmatter(current, value) || changed;
		}
	}
	if (changed) {
		reorder(data, mergeOrder({ base: Object.keys(desired), preferred: present }));
	}
	return changed;
}

/**
 * Rewrites an object's keys in a given order.
 * @param data The object, changed in place.
 * @param order The keys.
 */
function reorder(
	data: Record<string, unknown>,
	order: string[]
): void {
	const entries = order
		.filter((key) => key in data)
		.map((key) => [key, data[key]] as const);
	for (const [key] of entries) {
		Reflect.deleteProperty(data, key);
	}
	for (const [key, value] of entries) {
		data[key] = value;
	}
}

/**
 * Returns whether a value is unfilled.
 * @param value The value.
 * @returns Whether it is nullish, `''`, or an empty list.
 */
function isEmpty(value: unknown): boolean {
	return value === undefined
		|| value === null
		|| value === ''
		|| (Array.isArray(value) && value.length === 0);
}