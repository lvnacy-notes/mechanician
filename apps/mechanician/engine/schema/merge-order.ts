/** @file Orders a schema's fields against a base order. */

/**
 * Returns the written order: `preferred` as listed, with each omitted base
 * name placed after its nearest preceding base name.
 * @param orders The base order and the preferred order.
 * @returns The merged order, without repeats.
 */
export function mergeOrder(orders: {
	base: string[];
	preferred: string[];
}): string[] {
	const { base, preferred } = orders;
	const merged = Array.from(new Set(preferred));

	base.forEach((name, index) => {
		if (merged.includes(name)) {
			return;
		}
		const previous = base
			.slice(0, index)
			.reverse()
			.find((candidate) => merged.includes(candidate));
		const at = previous === undefined ? 0 : merged.indexOf(previous) + 1;
		merged.splice(
			at,
			0,
			name
		);
	});

	return merged;
}