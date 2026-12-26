/** @file Tests what the v1 API accepts. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { buildApiV1 } from '.';
import { ClassRegistry } from '../../engine';
import { buildApp, buildClass } from '../../test/fakes';

describe('buildApiV1', () => {
	it('refuses to register a class that does not extend BaseClass', () => {
		const api = buildApiV1(buildApp(), new ClassRegistry());

		expect(() => api.registry.register(buildClass())).toThrow('extending BaseClass');
		expect(api.registry.list()).toEqual([]);
	});

	it('refuses to create an instance that does not extend BaseClass', async () => {
		const api = buildApiV1(buildApp(), new ClassRegistry());

		const creation = api.engine.createNote({} as never);

		await expect(creation).rejects.toThrow('extending BaseClass');
	});
});