/** @file Formats Chicago 18th edition author-date citations. */
import type { CitationFields, ContributorName } from '@lvnacy/mechanician-pact';

import { editionLabel, isoDate } from './elements';
import {
	formatNameInverted,
	formatNameNormal,
	formatPageRange,
	joinNamesNormal
} from './name-format';
import {
	italic,
	joinSentences,
	quoteTitle
} from './punctuation';

const DEGREE_LABELS: Record<string, string> = {
	Doctoral: 'PhD diss.',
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
	const issue = fields.issue ? `(${ fields.issue })` : '';
	const unnumbered = fields.issue ? `no. ${ fields.issue }` : '';
	const journal = fields.volume
		? [
			italic(fields.periodical),
			fields.volume,
			issue
		].filter(Boolean).join(' ')
		: [italic(fields.periodical), unnumbered].filter(Boolean).join(', ');
	const source = [journal, formatPageRange(fields.pageRange ?? '')]
		.filter(Boolean)
		.join(fields.volume || fields.issue ? ': ' : ', ');

	return entry(
		fields,
		quoteTitle(fields.title),
		[source]
	);
}

/** Cites a chapter of a parent work. */
export function formatChapter(fields: CitationFields): string {
	return part(fields, fields.parentWork);
}

/** Cites a standalone volume; a periodical issue has no citation. */
export function formatCollection(fields: CitationFields): string {
	return fields.periodical ? '' : book(fields);
}

/** Cites an entry of a reference work. */
export function formatEntry(fields: CitationFields): string {
	return part(fields, fields.referenceWork);
}

/** Cites an essay, as part of its collection when it has one. */
export function formatEssay(fields: CitationFields): string {
	const container = fields.collections?.[0];
	return container ? part(fields, container) : book(fields);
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
		quoteTitle(fields.title),
		[
			interviewer.length > 0 ? `Interview by ${ joinNamesNormal(interviewer) }` : '',
			italic(fields.collections?.[0])
		]
	);
}

/** Cites a lecture by its delivery date. */
export function formatLecture(fields: CitationFields): string {
	const delivered = isoDate(fields.deliveryDate);
	const day = delivered ? `${ MONTHS[delivered.month] } ${ delivered.day }` : '';
	const presented = fields.event ? `Lecture presented at ${ fields.event }` : 'Lecture';
	const year = delivered?.year ?? fields.deliveryDate;

	return entry(
		{ ...fields, year: year === undefined || year === '' ? fields.year : year },
		quoteTitle(fields.title),
		[[presented, day].filter(Boolean).join(', ')]
	);
}

/** Cites a monograph. */
export function formatMonograph(fields: CitationFields): string {
	return book(fields);
}

/** Cites a recording with its format. */
export function formatRecord(fields: CitationFields): string {
	const container = fields.collections?.[0];
	return container ? part(
		fields,
		container,
		fields.format
	) : book(fields, fields.format);
}

/** Cites a report, by its commissioning body when unsigned. */
export function formatReport(fields: CitationFields): string {
	const signed = (fields.authors?.length ?? 0) > 0;

	return entry(
		fields,
		italic(fields.title),
		[fields.reportNumber ? `Report No. ${ fields.reportNumber }` : '', fields.publisher],
		signed ? undefined : fields.commissioningBody
	);
}

/** Cites a review of a work. */
export function formatReview(fields: CitationFields): string {
	return entry(
		fields,
		quoteTitle(fields.title),
		[
			fields.subjectWork ? `Review of ${ italic(fields.subjectWork) }` : '',
			italic(fields.collections?.[0])
		]
	);
}

/** Cites a thesis with its degree and institution. */
export function formatThesis(fields: CitationFields): string {
	const degree = fields.degree && (DEGREE_LABELS[fields.degree] ?? fields.degree);

	return entry(
		fields,
		quoteTitle(fields.title),
		[[degree, fields.institution].filter(Boolean).join(', ')]
	);
}

/** Joins a whole author list by the Chicago rule. */
export function joinAuthorsChicagoAuthorDate(names: ContributorName[]): string {
	const [first, ...rest] = names;
	if (!first) {
		return '';
	}
	const lead = formatNameInverted(first);
	if (names.length > 6) {
		return `${ lead }, ${ rest.slice(0, 2).map(formatNameNormal).join(', ') }, et al.`;
	}
	const others = rest.map(formatNameNormal);
	const last = others.pop();
	return last ? `${ [lead, ...others].join(', ') }, and ${ last }` : lead;
}

/** Cites a work that stands alone. */
function book(
	fields: CitationFields,
	format?: string
): string {
	const {
		authors = [],
		editors = [],
		translators = []
	} = fields;

	return entry(
		fields,
		italic(fields.title),
		[
			translators.length > 0 ? `Translated by ${ joinNamesNormal(translators) }` : '',
			authors.length > 0 && editors.length > 0 ? `Edited by ${ joinNamesNormal(editors) }` : '',
			editionLabel(fields.edition),
			fields.publisher,
			format
		]
	);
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
		? `${ joinAuthorsChicagoAuthorDate(editors) }, ${ editors.length > 1 ? 'eds.' : 'ed.' }`
		: '';
	const lead = author ?? (authors.length > 0 ? joinAuthorsChicagoAuthorDate(authors) : edited);
	const date = fields.year || 'n.d.';
	const opening = lead ? [
		lead,
		date,
		title
	] : [title, date];

	return joinSentences([...opening, ...source]);
}

/** Cites a work held within another. */
function part(
	fields: CitationFields,
	container: string | undefined,
	format?: string
): string {
	const { editors = [], translators = [] } = fields;
	const source = [
		container ? `In ${ italic(container) }` : '',
		editionLabel(fields.edition),
		translators.length > 0 ? `translated by ${ joinNamesNormal(translators) }` : '',
		editors.length > 0 ? `edited by ${ joinNamesNormal(editors) }` : '',
		formatPageRange(fields.pageRange ?? '')
	].filter(Boolean).join(', ');

	return entry(
		{ ...fields, editors: [] },
		quoteTitle(fields.title),
		[
			source,
			fields.publisher,
			format
		]
	);
}
