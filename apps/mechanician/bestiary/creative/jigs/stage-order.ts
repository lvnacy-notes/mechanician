/** @file Orders and names the stages of a story. */
import { mergeOrder } from '../../../engine';

/** The most stages a story holds, `final` included. */
const MAX_STAGES = 7;

/** The highest numbered edit. */
const MAX_EDIT = 5;

/**
 * Throws for a numbered edit past the highest one.
 * @param stage The stage.
 */
export function assertEditLimit(stage: string): void {
	if (editNumber(stage) > MAX_EDIT) {
		throw new Error(`A story stops at edit ${ MAX_EDIT }. Rewrite it or burn it.`);
	}
}

/**
 * Returns the name the current `final` stage takes when a new one is added.
 * Throws past the highest numbered edit.
 * @param stages The existing stages.
 * @returns The next numbered edit.
 */
export function nextEditName(stages: string[]): string {
	const highest = Math.max(0, ...stages.map((stage) => editNumber(stage)));
	const next = highest + 1;
	if (next > MAX_EDIT) {
		throw new Error(`A story stops at edit ${ MAX_EDIT }. Rewrite it or burn it.`);
	}
	const suffix = [
		'st',
		'nd',
		'rd'
	][next - 1] ?? 'th';
	return `${ next }${ suffix }-edit`;
}

/**
 * Returns a story's stages in order: the existing ones, with the missing
 * pipeline stages placed among them and `final` last. Throws on a serial
 * conversion and past the stage limit.
 * @param stages The length/form, its pipeline, and the existing stages.
 * @returns The ordered stages.
 */
export function orderStages(stages: {
	lengthForm: string;
	pipeline: string[];
	existing: string[];
}): string[] {
	const {
		existing,
		lengthForm,
		pipeline
	} = stages;
	const foreign = lengthForm === 'serial'
		? ['shitty-first-draft']
		: ['serial-draft', 'reassembly'];
	if (existing.some((stage) => foreign.includes(stage))) {
		throw new Error('A serial cannot be converted to or from another story category.');
	}
	const merged = mergeOrder({ base: pipeline, preferred: existing });
	const ordered = [
		...merged.filter((stage) => stage !== 'final'),
		...merged.filter((stage) => stage === 'final')
	];
	if (ordered.length > MAX_STAGES) {
		throw new Error(`A story holds at most ${ MAX_STAGES } stages.`);
	}
	return ordered;
}

/**
 * Returns the number of a numbered edit stage.
 * @param stage The stage.
 * @returns The number, or `0`.
 */
function editNumber(stage: string): number {
	return Number(/^(\d+)(?:st|nd|rd|th)-edit$/.exec(stage)?.[1] ?? 0);
}