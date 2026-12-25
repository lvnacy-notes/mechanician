/** @file Holds the claims on `class` values. */
import type {
	ClassStatic,
	RegistryApi
} from '@lvnacy/mechanician-pact';
import { assertClassStatic } from './guards';

/**
 * Holds the claims on `class` values. A class is admitted only when it
 * satisfies the static side of the class contract and its value is unclaimed.
 */
export class ClassRegistry implements RegistryApi {
	private readonly claims = new Map<string, ClassStatic>();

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
