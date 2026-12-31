/** @file Formats APA 7th edition citations. */
import type { CitationFields, ContributorName } from '@lvnacy/mechanician-pact';

import {
	editionLabel,
	isoDate,
	pageLabel
} from './elements';
import {
	formatNameAPA,
	formatPageRange,
	initials
} from './name-format';
import {
	italic,
	joinSentences,
	sentence
} from './punctuation';

const DEGREE_LABELS: Record<string, string> = {
	Doctoral: 'Doctoral dissertation',
	'Master\'s': 'Master\'s thesis'
};
const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];

/** Cites an article in its periodical. */
export function formatArticle(fields: CitationFields): string {
	const volume = `${ italic(fields.volume) }${ fields.issue ? `(${ fields.issue })` : '' }`;
	const pages = formatPageRange(fields.pageRange ?? '');

	return entry(
		fields,
		fields.title,
		[[
			italic(fields.periodical),
			volume,
			pages
		].filter(Boolean).join(', ')]
	);
}

/** Cites a chapter of a parent work. */
export function formatChapter(fields: CitationFields): string {
	return part(
		fields,
		fields.parentWork,
		fields.title
	);
}

/** Cites a standalone volume; a periodical issue has no citation. */
export function formatCollection(fields: CitationFields): string {
	return fields.periodical ? '' : book(fields, italic(fields.title));
}

/** Cites an entry of a reference work. */
export function formatEntry(fields: CitationFields): string {
	return part(
		fields,
		fields.referenceWork,
		fields.title
	);
}

/** Cites an essay, as part of its collection when it has one. */
export function formatEssay(fields: CitationFields): string {
	const container = fields.collections?.[0];
	return container ? part(
		fields,
		container,
		fields.title
	) : book(fields, italic(fields.title));
}

/** Cites an interview, with the interviewee in the author position. */
export function formatInterview(fields: CitationFields): string {
	const { interviewer = [] } = fields;

	return entry(
		{
			...fields,
			authors: fields.interviewee,
			editors: []
		},
		fields.title,
		[
			interviewer.length > 0 ? `Interview by ${ joinNames(interviewer) }` : '',
			italic(fields.collections?.[0])
		]
	);
}

/** Cites a lecture by its delivery date. */
export function formatLecture(fields: CitationFields): string {
	const delivered = isoDate(fields.deliveryDate);
	const date = delivered
		? `${ delivered.year }, ${ MONTHS[delivered.month] } ${ delivered.day }`
		: fields.deliveryDate;

	return entry(
		{ ...fields, year: date === undefined || date === '' ? fields.year : date },
		`${ italic(fields.title) } [Lecture]`,
		[fields.event]
	);
}

/** Cites a monograph. */
export function formatMonograph(fields: CitationFields): string {
	return book(fields, italic(fields.title));
}

/** Cites a recording with its format. */
export function formatRecord(fields: CitationFields): string {
	const format = fields.format ? ` [${ fields.format }]` : '';
	const container = fields.collections?.[0];

	return container
		? part(
			fields,
			container,
			`${ fields.title }${ format }`
		)
		: book(fields, `${ italic(fields.title) }${ format }`);
}

/** Cites a report, by its commissioning body when unsigned. */
export function formatReport(fields: CitationFields): string {
	const number = fields.reportNumber ? ` (Report No. ${ fields.reportNumber })` : '';
	const signed = (fields.authors?.length ?? 0) > 0;
	const repeated = !signed && fields.publisher === fields.commissioningBody;

	return entry(
		fields,
		`${ italic(fields.title) }${ number }`,
		[repeated ? '' : fields.publisher],
		signed ? undefined : fields.commissioningBody
	);
}

/** Cites a review of a work. */
export function formatReview(fields: CitationFields): string {
	const subject = fields.subjectWork ? ` [Review of ${ italic(fields.subjectWork) }]` : '';

	return entry(
		fields,
		`${ fields.title }${ subject }`,
		[italic(fields.collections?.[0])]
	);
}

/** Cites a thesis with its degree and institution. */
export function formatThesis(fields: CitationFields): string {
	const degree = fields.degree && (DEGREE_LABELS[fields.degree] ?? fields.degree);
	const description = [degree, fields.institution].filter(Boolean).join(', ');
	const suffix = description ? ` [${ description }]` : '';

	return entry(
		fields,
		`${ italic(fields.title) }${ suffix }`,
		[]
	);
}

/** Joins a whole author list by the APA rule. */
export function joinAuthorsAPA(names: ContributorName[]): string {
	const formatted = names.map(formatNameAPA);
	if (formatted.length <= 1) {
		return formatted[0] ?? '';
	}
	if (formatted.length > 20) {
		return `${ formatted.slice(0, 19).join(', ') }, . . . ${ formatted[formatted.length - 1] }`;
	}
	return `${ formatted.slice(0, -1).join(', ') }, & ${ formatted[formatted.length - 1] }`;
}

/** Cites a work that stands alone. */
function book(
	fields: CitationFields,
	title: string
): string {
	const {
		authors = [],
		editors = [],
		translators = []
	} = fields;
	const details = [
		translators.length > 0 ? `${ joinNames(translators) }, Trans.` : '',
		authors.length > 0 && editors.length > 0
			? `${ joinNames(editors) }, ${ editorRole(editors) }`
			: '',
		editionLabel(fields.edition)
	].filter(Boolean).join('; ');

	return entry(
		fields,
		`${ title }${ details ? ` (${ details })` : '' }`,
		[fields.publisher]
	);
}

/** Labels one editor or several. */
function editorRole(editors: ContributorName[]): string {
	return editors.length > 1 ? 'Eds.' : 'Ed.';
}

/** Orders an entry, led by its title when there is no author. */
function entry(
	fields: CitationFields,
	title: string,
	source: (string | undefined)[],
	author?: string
): string {
	const { authors = [], editors = [] } = fields;
	const edited = editors.length > 0
		? `${ joinAuthorsAPA(editors) } (${ editorRole(editors) })`
		: '';
	const lead = author ?? (authors.length > 0 ? joinAuthorsAPA(authors) : edited);
	const date = `(${ fields.year || 'n.d.' })`;
	const opening = lead ? [`${ sentence(lead) } ${ date }`, title] : [title, date];

	return joinSentences([...opening, ...source]);
}

/** Joins names with initials first. */
function joinNames(names: ContributorName[]): string {
	const formatted = names.map(({
		first,
		last,
		suffix
	}) => {
		const name = [initials(first), last].filter(Boolean).join(' ');
		return suffix ? `${ name }, ${ suffix }` : name;
	});
	if (formatted.length <= 2) {
		return formatted.join(' & ');
	}
	return `${ formatted.slice(0, -1).join(', ') }, & ${ formatted[formatted.length - 1] }`;
}

/** Cites a work held within another. */
function part(
	fields: CitationFields,
	container: string | undefined,
	title: string
): string {
	const { editors = [], translators = [] } = fields;
	const credit = translators.length > 0 ? ` (${ joinNames(translators) }, Trans.)` : '';
	const details = [editionLabel(fields.edition), pageLabel(fields.pageRange)]
		.filter(Boolean)
		.join(', ');
	const credited = editors.length > 0
		? `${ joinNames(editors) } (${ editorRole(editors) }), `
		: '';
	const source = container
		? `In ${ credited }${ italic(container) }${ details ? ` (${ details })` : '' }`
		: '';

	return entry(
		{ ...fields, editors: [] },
		`${ title }${ credit }`,
		[source, fields.publisher]
	);
}
