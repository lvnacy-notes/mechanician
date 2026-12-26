/** @file Tests claiming `class` values. */
import type { ClassStatic } from '@lvnacy/mechanician-pact';
import {
	describe,
	expect,
	it
} from 'vitest';
import { ClassRegistry } from './ClassRegistry';
import { buildClass } from '../../test/fakes';

describe('ClassRegistry', () => {
	it('lists the claimed values in order', () => {
		const registry = new ClassRegistry();

		registry.register(buildClass({ classValue: 'b' }));
		registry.register(buildClass({ classValue: 'a' }));

		expect(registry.list()).toEqual(['a', 'b']);
		expect(registry.has('a')).toBe(true);
	});

	it('refuses a claimed value', () => {
		const registry = new ClassRegistry();
		registry.register(buildClass());

		expect(() => registry.register(buildClass())).toThrow('already claimed');
	});

	it('claims nothing for a subclass that keeps its parent value', () => {
		const registry = new ClassRegistry();
		const Parent = buildClass() as unknown as new () => object;
		registry.register(Parent as unknown as ClassStatic);

		registry.register(class Child extends Parent {} as unknown as ClassStatic);

		expect(registry.list()).toEqual(['sample']);
	});

	it('claims nothing for a class that fails validation', () => {
		const registry = new ClassRegistry();

		expect(() => registry.register(buildClass({ resolveFolder: undefined }))).toThrow();
		expect(registry.list()).toEqual([]);
	});
});