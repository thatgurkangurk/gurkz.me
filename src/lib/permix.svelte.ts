import type { Permix } from "permix";
import { createComponents, usePermix as libUsePermix } from "permix/svelte";
import { createContext } from "svelte";

import type { PermissionsDefinition } from "./permix.js";

export const [getPermix, setPermix] = createContext<Permix<PermissionsDefinition>>();

const contextProxy = new Proxy({} as Permix<PermissionsDefinition>, {
	get(_, prop) {
		const instance = getPermix();
		const value = Reflect.get(instance, prop, instance);
		return typeof value === "function" ? value.bind(instance) : value;
	}
});

export const { Check } = createComponents<PermissionsDefinition>(contextProxy);
export const usePermix = () => libUsePermix(contextProxy);
