/** @file Maps a story's length/form to its ordered manuscript stages. */

/** Stage list shared by `novella` and `novel`. */
const NOVELLA_PIPELINE = [
	'shitty-first-draft',
	'1st-edit',
	'2nd-edit',
	'3rd-edit',
	'final'
];

/** Ordered stage list for each length/form. */
const STAGE_PIPELINES: Record<string, string[]> = {
	'novel': NOVELLA_PIPELINE,
	'novelette': [
		'shitty-first-draft',
		'1st-edit',
		'2nd-edit',
		'final'
	],
	'novella': NOVELLA_PIPELINE,
	'serial': [
		'serial-draft',
		'reassembly',
		'1st-edit',
		'2nd-edit',
		'3rd-edit',
		'final'
	],
	'short-story': [
		'shitty-first-draft',
		'1st-edit',
		'final'
	]
};

/**
 * Returns the stage before `stage`, or `null` for the first stage.
 * @param lengthForm The length/form.
 * @param stage The stage.
 * @returns The prior stage.
 */
export function getPriorStage(
	lengthForm: string,
	stage: string
): string | null {
	const index = getStageIndex(lengthForm, stage);
	return getStagePipeline(lengthForm)[index - 1] ?? null;
}

/**
 * Returns the position of a stage in a pipeline. Throws when it is not in it.
 * @param lengthForm The length/form.
 * @param stage The stage.
 * @returns The zero-based position.
 */
export function getStageIndex(
	lengthForm: string,
	stage: string
): number {
	const index = getStagePipeline(lengthForm).indexOf(stage);
	if (index === -1) {
		throw new Error(`Stage "${ stage }" is not part of the "${ lengthForm }" pipeline.`);
	}
	return index;
}

/**
 * Returns the ordered stage list for a length/form. Throws when there is none.
 * @param lengthForm The length/form.
 * @returns The stages.
 */
export function getStagePipeline(lengthForm: string): string[] {
	const pipeline = STAGE_PIPELINES[lengthForm];
	if (!pipeline) {
		throw new Error(`No stage pipeline defined for length/form "${ lengthForm }".`);
	}
	return [...pipeline];
}