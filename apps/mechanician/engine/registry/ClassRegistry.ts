/** @file Holds the orthodox classes and the claims on `class` values. */
import type { ClassStatic, RegistryApi } from '@lvnacy/mechanician-pact';
import { assertClassStatic } from './guards';
import { layoutNamesOf } from '../pipeline/class-static';
import type { CreatableClass, OrthodoxClass } from '../../types';

/**
 * Holds the orthodox classes and the claims on `class` values. A claim is
 * admitted only when the class satisfies the static side of the class contract
 * and its value is unclaimed.
 */
export class ClassRegistry implements RegistryApi {
	private readonly claims = new Map<string, ClassStatic>();
	private readonly orthodox = new Set<unknown>();

	/**
	 * Records a class as orthodox, making its layout the reference for the
	 * classes that extend it.
	 * @param cls The class.
	 */
	addOrthodox(cls: OrthodoxClass): void {
		this.orthodox.add(cls);
	}

	/**
	 * Throws when a class's layout lacks a name held by the layout of its
	 * nearest orthodox parent. Passes an orthodox class, and a class with no
	 * orthodox parent.
	 * @param cls The class.
	 */
	assertOrthodoxLayout(cls: CreatableClass & { readonly name: string }): void {
		let parent: unknown = cls;
		while (typeof parent === 'function' && !this.orthodox.has(parent)) {
			parent = Object.getPrototypeOf(parent);
		}
		if (parent === cls || typeof parent !== 'function') {
			return;
		}

		const names = new Set(layoutNamesOf(cls, cls.name));
		const missing = layoutNamesOf(parent as unknown as CreatableClass, parent.name)
			.filter((name) => !names.has(name));
		if (missing.length > 0) {
			throw new Error(`${ cls.name }: fieldLayout() is missing "${ missing.join('", "') }" from ${ parent.name }.`);
		}
	}

	/**
	 * Returns whether a `class` value is claimed.
	 * @param classValue The `class` value.
	 * @returns Whether it is claimed.
	 */
	has(classValue: string): boolean {
		return this.claims.has(classValue);
	}

	/**
	 * Returns the claimed `class` values, sorted.
	 * @returns The values.
	 */
	list(): string[] {
		return [...this.claims.keys()].sort();
	}

	/**
	 * Validates the class and, when it declares its own `classValue`,
	 * claims that value. Throws when the class does not satisfy the
	 * contract or the value is claimed.
	 * @param cls The class.
	 */
	register(cls: ClassStatic): void {
		assertClassStatic(cls);
		if (!Object.prototype.hasOwnProperty.call(cls, 'classValue')) {
			return;
		}

		const existing = this.claims.get(cls.classValue);
		if (existing) {
			throw new Error(`Cannot register ${ cls.name }: the class value "${ cls.classValue }" is already claimed by ${ existing.name }.`);
		}

		this.claims.set(cls.classValue, cls);
	}
}