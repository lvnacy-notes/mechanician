/** @file Apparatus-level metadata wrapper around an image file. */
import type { App } from 'obsidian';
import type {
	CategoryGroup,
	FieldLayoutEntry,
	FrontmatterValue,
	ImageInstance,
	ImageOptions
} from '@lvnacy/mechanician-pact';
import { BaseClass } from './BaseClass';

/** A note recording an image's provenance and embedding the image. */
export class Image extends BaseClass implements ImageInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'image';

	readonly altText: string;
	readonly attribution: string;
	readonly caption: string;
	readonly imageVaultPath: string;
	readonly license: string;
	readonly source: string;

	/**
	 * Stores the app and the image note's options.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: ImageOptions) {
		super(app, options);
		this.altText = options.altText ?? '';
		this.attribution = options.attribution ?? '';
		this.caption = options.caption ?? '';
		this.imageVaultPath = options.imageVaultPath ?? '';
		this.license = options.license ?? '';
		this.source = options.source ?? '';
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns One group of stackable values.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [{
			values: [
				'artwork',
				'cover',
				'diagram',
				'illustration',
				'map',
				'photograph',
				'portrait',
				'screenshot'
			]
		}];
	}

	/**
	 * Returns the base layout with the image keys before `context`.
	 * @returns The layout.
	 */
	static override fieldLayout(): FieldLayoutEntry[] {
		const base = super.fieldLayout();
		const at = base.findIndex((entry) => 'key' in entry && entry.key === 'context');
		const own = [
			'source',
			'attribution',
			'license',
			'alt-text',
			'caption'
		].map((key) => ({ key }));

		return [
			...base.slice(0, at),
			...own,
			...base.slice(at)
		];
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'alt-text':
				return this.altText;
			case 'attribution':
				return this.attribution;
			case 'caption':
				return this.caption;
			case 'license':
				return this.license;
			case 'source':
				return this.source;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the image embed, or `''` without an image path.
	 * @returns The body.
	 */
	override getBody(): string {
		return this.imageVaultPath ? `![[${ this.imageVaultPath }]]` : '';
	}
}