/** @file The stage and status vocabularies of manuscripts and scenes. */
import { SERIAL_STAGE } from '../../../types';

/**
 * Returns the status field key of a stage.
 * @param stage The stage.
 * @returns `serial-status` at the serial stage, else `editorial-status`.
 */
export function statusFieldFor(stage: string): string {
	return stage === SERIAL_STAGE ? 'serial-status' : 'editorial-status';
}