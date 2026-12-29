/** @file The types that describe a category vocabulary. */

/******************************************************************************
 * Interfaces
 *****************************************************************************/

/** One group of a closed category vocabulary. */
export interface CategoryGroup {
	/** The selectable values. */
	values: string[];
	/** Whether only one value of the group can be chosen. */
	pickOne?: boolean;
	/** A value that must be chosen before the group is offered. */
	requires?: string;
}
