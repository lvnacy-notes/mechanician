/** @file Apparatus-level metadata wrapper around an image file. */

import type { App } from 'obsidian';

import type {
	BaseModalResult,
	BaseOptions,
	FieldLayoutEntry,
	FrontmatterValue,
	MechanicianApiV1,
} from '@lvnacy/mechanician-pact';

/** The options an Image note accepts. */
export interface ImageOptions extends BaseOptions {
	imageVaultPath?: string;
	source?: string;
	attribution?: string;
	license?: string;
	altText?: string;
	caption?: string;
}

/** The Image class, built against a Mechanician API. */
export type ImageClass = ReturnType<typeof buildImage>;

const IMAGE_KEYS = [
	'source',
	'attribution',
	'license',
	'alt-text',
	'caption',
];

const classes = new WeakMap<MechanicianApiV1, ImageClass>();

/**
 * Builds the Image class by extending the `BaseClass` the plugin serves.
 * @param api The Mechanician API.
 * @returns The Image class.
 */
export function buildImage(api: MechanicianApiV1) {
	return class Image extends api.core.BaseClass {
		static override classValue = 'image';

		readonly imageVaultPath: string;
		readonly source: string;
		readonly attribution: string;
		readonly license: string;
		readonly altText: string;
		readonly caption: string;

		/**
		 * Stores the app and the image note's options.
		 * @param app The Obsidian app.
		 * @param options The image note's options.
		 */
		constructor(app: App, options: ImageOptions) {
			super(app, options);

			this.imageVaultPath = options.imageVaultPath ?? '';
			this.source = options.source ?? '';
			this.attribution = options.attribution ?? '';
			this.license = options.license ?? '';
			this.altText = options.altText ?? '';
			this.caption = options.caption ?? '';
		}

		/**
		 * Returns the class's valid category strings.
		 * @returns The category strings.
		 */
		static override categoryOptions(): string[] {
			return [
				'artwork',
				'cover',
				'diagram',
				'illustration',
				'map',
				'photograph',
				'portrait',
				'screenshot',
			];
		}

		/**
		 * Returns the frontmatter order: the base keys with the image keys placed before `context`.
		 * @returns The layout.
		 */
		static override fieldLayout(): FieldLayoutEntry[] {
			const base = api.core.BaseClass.fieldLayout();
			const at = base.findIndex((entry) => entry.key === 'context');
			return [
				...base.slice(0, at),
				...IMAGE_KEYS.map((key) => ({ key })),
				...base.slice(at),
			];
		}

		/**
		 * Returns the value for a layout key.
		 * @param key The layout key.
		 * @returns The value.
		 */
		override fieldValue(key: string): FrontmatterValue | undefined {
			switch (key) {
				case 'source':
					return this.source;
				case 'attribution':
					return this.attribution;
				case 'license':
					return this.license;
				case 'alt-text':
					return this.altText;
				case 'caption':
					return this.caption;
				default:
					return super.fieldValue(key);
			}
		}

		/**
		 * Returns the image embed, or `''` when `imageVaultPath` is empty.
		 * @returns The body.
		 */
		override getBody(): string {
			if (!this.imageVaultPath) {
				return '';
			}

			return `![[${ this.imageVaultPath }]]`;
		}
	};
}

/**
 * Returns the Image class for an API, building it once per API object.
 * @param api The Mechanician API.
 * @returns The Image class.
 */
export function getImage(api: MechanicianApiV1): ImageClass {
	const existing = classes.get(api);
	if (existing) {
		return existing;
	}

	const built = buildImage(api);
	classes.set(api, built);
	return built;
}

/**
 * Reads a list of strings from a modal result.
 * @param result The modal result.
 * @param key The result key.
 * @returns The strings.
 */
function listFrom(result: BaseModalResult, key: string): string[] {
	const value = result[key];
	return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

/**
 * Reads a string from a modal result.
 * @param result The modal result.
 * @param key The result key.
 * @returns The string, or `''` when the value is not one.
 */
function textFrom(result: BaseModalResult, key: string): string {
	const value = result[key];
	return typeof value === 'string' ? value : '';
}

/**
 * Builds Image options from a modal result and the destination folder.
 * @param result The modal result.
 * @param folder The destination folder.
 * @returns The options.
 */
export function imageOptionsFrom(result: BaseModalResult, folder: string): ImageOptions {
	return {
		filename: textFrom(result, 'filename'),
		folder,
		category: listFrom(result, 'category'),
		affiliations: listFrom(result, 'affiliations'),
		context: listFrom(result, 'context'),
		tags: listFrom(result, 'tags'),
		imageVaultPath: textFrom(result, 'imageVaultPath'),
		source: textFrom(result, 'source'),
		attribution: textFrom(result, 'attribution'),
		license: textFrom(result, 'license'),
		altText: textFrom(result, 'altText'),
		caption: textFrom(result, 'caption'),
	};
}