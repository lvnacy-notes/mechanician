/**
 * @file ESLint rule for line breaks in literal, destructuring, import,
 * parameter and argument lists.
 */

const MAX_LINE_LENGTH = 100;
const TAB_WIDTH = 4;

const rule = { meta: {
	type: 'layout',
	docs: { description: 'Require or forbid one item per line by list size and line length' },
	fixable: 'whitespace',
	schema: [],
	messages: {
		breakList: 'Put each item of this list on its own line.',
		joinList: 'This list fits on one line.',
		spacing: 'Fix the spacing inside this list.'
	}
}, create(context) {
	const { sourceCode } = context;

	const checkImport = (node) => {
		const items = node.specifiers.filter((specifier) => specifier.type === 'ImportSpecifier');

		if (items.length > 0) {
			checkList({
				context,
				node,
				items,
				open: sourceCode.getTokenBefore(items[0], (token) => token.value === '{'),
				close: sourceCode.getTokenAfter(
					items[items.length - 1],
					(token) => token.value === '}'
				),
				minItems: 3,
				minItemsWhenLong: 2
			});
		}
	};

	const checkPattern = (node) => checkList({
		context,
		node,
		items: node.elements ?? node.properties,
		open: sourceCode.getFirstToken(node),
		close: node.typeAnnotation
			? sourceCode.getTokenBefore(
				node.typeAnnotation,
				(token) => token.value === '}' || token.value === ']'
			)
			: sourceCode.getLastToken(node),
		minItems: 3,
		minItemsWhenLong: 2
	});

	const checkCall = (node) => {
		const open = sourceCode.getTokenAfter(
			node.typeArguments ?? node.callee,
			(token) => token.value === '('
		);

		if (open && open.range[0] < node.range[1]) {
			checkList({
				context,
				node,
				items: node.arguments,
				open,
				close: sourceCode.getLastToken(node),
				minItems: 3,
				minItemsWhenLong: 2
			});
		}
	};

	const checkLiteral = (node) => checkList({
		context,
		node,
		items: node.elements ?? node.properties,
		open: sourceCode.getFirstToken(node),
		close: sourceCode.getLastToken(node),
		minItems: 3,
		minItemsWhenLong: 2
	});

	const checkParams = ({
		node,
		minItems,
		minItemsWhenLong = minItems
	}) => {
		const { params } = node;

		const open = params.length > 0 && sourceCode.getTokenBefore(params[0]);

		if (open?.value !== '(') {
			return;
		}

		checkList({
			context,
			node,
			items: params,
			open,
			close: sourceCode.getTokenAfter(
				params[params.length - 1],
				(token) => token.value === ')'
			),
			minItems,
			minItemsWhenLong
		});
	};

	const checkDeclaration = (node) => checkParams({ node, minItems: 2 });

	const checkExpression = (node) => checkParams({
		node,
		minItems: 3,
		minItemsWhenLong: 2
	});

	const checkSignature = (node) => checkParams({
		node,
		minItems: 3,
		minItemsWhenLong: 2
	});

	return {
		ArrayExpression: checkLiteral,
		ArrayPattern: checkPattern,
		ArrowFunctionExpression: checkExpression,
		ImportDeclaration: checkImport,
		CallExpression: checkCall,
		FunctionDeclaration: checkDeclaration,
		FunctionExpression: checkExpression,
		NewExpression: checkCall,
		ObjectExpression: checkLiteral,
		ObjectPattern: checkPattern,
		TSCallSignatureDeclaration: checkSignature,
		TSConstructSignatureDeclaration: checkSignature,
		TSConstructorType: checkSignature,
		TSDeclareFunction: checkSignature,
		TSEmptyBodyFunctionExpression: checkSignature,
		TSFunctionType: checkSignature,
		TSMethodSignature: checkSignature
	};
} };

/**
 * Reports a list that needs one item per line, or a short list that fits on one
 * line.
 *
 * @param {object} options
 * @param {object} options.context Rule context.
 * @param {object} options.node Node that owns the list.
 * @param {Array<object|null>} options.items Items of the list.
 * @param {object} options.open Opening delimiter token.
 * @param {object} options.close Closing delimiter token.
 * @param {number} options.minItems Item count that always requires breaking.
 * @param {number} [options.minItemsWhenLong] Item count that requires breaking
 *     on a long line.
 */
function checkList({
	context,
	node,
	items,
	open,
	close,
	minItems,
	minItemsWhenLong = minItems
}) {
	if (items.length === 0) {
		return;
	}

	const { sourceCode } = context;
	const gaps = getGaps({
		sourceCode,
		node,
		items,
		open,
		close
	});
	const isUnbroken = ([before, after]) => before.loc.end.line === after.loc.start.line;
	const unbroken = gaps.filter(isUnbroken);
	const broken = gaps.filter((gap) => !isUnbroken(gap));
	const required = items.length >= minItems || items.length >= minItemsWhenLong
		&& unbroken.some(([before]) => getWidth(sourceCode.lines[before.loc.end.line - 1])
			> MAX_LINE_LENGTH);
	const hasComment = ([before, after]) => sourceCode.commentsExistBetween(before, after);

	const hasMultilineItem = items.some((item) => item
		&& item.loc.start.line !== item.loc.end.line);
	const mixed = unbroken.length > 0 && broken.length > 0;

	if (required && unbroken.length > 0 || hasMultilineItem && mixed) {
		context.report({
			node,
			loc: open.loc,
			messageId: 'breakList',
			fix: (fixer) => unbroken
				.filter((gap) => !hasComment(gap))
				.map(([before, after]) => fixer.replaceTextRange(
					[before.range[1], after.range[0]],
					'\n'
				))
		});
		return;
	}

	if (!required && broken.length === 0) {
		checkSpacing({
			context,
			node,
			gaps: [gaps[0], gaps[gaps.length - 1]],
			open,
			close
		});
		return;
	}

	if (required
		|| hasMultilineItem
		|| broken.length === 0
		|| broken.some(hasComment)) {
		return;
	}

	const joins = broken.map(([before, after]) => ({
		range: [before.range[1], after.range[0]],
		text: getJoinText({
			before,
			after,
			open,
			close
		})
	}));

	if (fitsWhenJoined({
		sourceCode,
		open,
		close,
		joins
	})) {
		context.report({
			node,
			loc: open.loc,
			messageId: 'joinList',
			fix: (fixer) => joins.map(({ range, text }) => fixer.replaceTextRange(range, text))
		});
	}
}

/**
 * Reports wrong spacing just inside the delimiters of a list that is on one
 * line.
 *
 * @param {object} options
 * @param {object} options.context Rule context.
 * @param {object} options.node Node that owns the list.
 * @param {Array<Array<object>>} options.gaps Token pairs at the two edges of
 *     the list.
 * @param {object} options.open Opening delimiter token.
 * @param {object} options.close Closing delimiter token.
 */
function checkSpacing({
	context,
	node,
	gaps,
	open,
	close
}) {
	const { sourceCode } = context;

	for (const [before, after] of gaps) {
		const text = getJoinText({
			before,
			after,
			open,
			close
		});

		if (
			!sourceCode.commentsExistBetween(before, after)
			&& sourceCode.text.slice(before.range[1], after.range[0]) !== text
		) {
			context.report({
				node,
				loc: before.loc,
				messageId: 'spacing',
				fix: (fixer) => fixer.replaceTextRange([before.range[1], after.range[0]], text)
			});
		}
	}
}

/**
 * Tests whether every line of a list stays within the maximum once its line
 * breaks are removed.
 *
 * @param {object} options
 * @param {object} options.sourceCode Source of the file being linted.
 * @param {object} options.open Opening delimiter token.
 * @param {object} options.close Closing delimiter token.
 * @param {Array<{range: number[], text: string}>} options.joins Replacements,
 *     in source order.
 * @returns {boolean} True when the joined lines fit.
 */
function fitsWhenJoined({
	sourceCode,
	open,
	close,
	joins
}) {
	const { text } = sourceCode;
	const start = text.lastIndexOf('\n', open.range[0]) + 1;
	const lineEnd = text.indexOf('\n', close.range[1]);
	const end = lineEnd === -1 ? text.length : lineEnd;
	let joined = '';
	let position = start;

	for (const join of joins) {
		joined += text.slice(position, join.range[0]) + join.text;
		position = join.range[1];
	}

	joined += text.slice(position, end);

	return joined
		.split(/\r?\n/u)
		.every((line) => getWidth(line) <= MAX_LINE_LENGTH);
}

/**
 * Collects the token pairs of a list between which a line break belongs.
 *
 * @param {object} options
 * @param {object} options.sourceCode Source of the file being linted.
 * @param {object} options.node Node that owns the list.
 * @param {Array<object|null>} options.items Items of the list.
 * @param {object} options.open Opening delimiter token.
 * @param {object} options.close Closing delimiter token.
 * @returns {Array<Array<object>>} Pairs of adjacent tokens.
 */
function getGaps({
	sourceCode,
	node,
	items,
	open,
	close
}) {
	const separators = sourceCode
		.getTokens(node)
		.filter((token) => token.value === ','
			&& token.range[0] > open.range[0]
			&& token.range[1] < close.range[1]
			&& sourceCode.getTokenAfter(token) !== close
			&& !items.some((item) => item
				&& token.range[0] >= item.range[0]
				&& token.range[1] <= item.range[1]));

	return [
		...[open, ...separators].map((token) => [token, sourceCode.getTokenAfter(token)]),
		[sourceCode.getTokenBefore(close), close]
	];
}

/**
 * Gives the text that replaces a line break inside a list.
 *
 * @param {object} options
 * @param {object} options.before Token ahead of the break.
 * @param {object} options.after Token following the break.
 * @param {object} options.open Opening delimiter token.
 * @param {object} options.close Closing delimiter token.
 * @returns {string} A space after separators and inside braces, otherwise
 *     nothing.
 */
function getJoinText({
	before,
	after,
	open,
	close
}) {
	const isEdge = before === open || after === close;

	return isEdge && open.value !== '{' ? '' : ' ';
}

/**
 * Measures a source line, counting tabs as tab stops.
 *
 * @param {string} line Text of the line.
 * @returns {number} Width in columns.
 */
function getWidth(line) {
	let width = 0;

	for (const character of line) {
		width += character === '\t' ? TAB_WIDTH - (width % TAB_WIDTH) : 1;
	}

	return width;
}

export default rule;