/** @file Names the scene template of each manuscript stage. */
import { SERIAL_STAGE } from '../../../types';

/** Filename suffixes identifying each kind of scene template. */
export const SCENE_TEMPLATE_SUFFIXES = {
	editorial: 'scene-editorial',
	reassembly: 'scene-reassembly',
	serial: 'scene-serial'
};

/**
 * Returns the scene-template suffix for a manuscript stage.
 * @param stage The stage.
 * @returns The suffix.
 */
export function sceneTemplateSuffixForStage(stage: string): string {
	if (stage === SERIAL_STAGE) {
		return SCENE_TEMPLATE_SUFFIXES.serial;
	}
	if (stage === 'reassembly') {
		return SCENE_TEMPLATE_SUFFIXES.reassembly;
	}
	return SCENE_TEMPLATE_SUFFIXES.editorial;
}