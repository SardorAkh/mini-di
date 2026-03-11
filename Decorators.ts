/**
 * MiniDI Decorators
 */

import {
    Constructor,
    Token,
    META_DEPENDENCIES,
    META_NEED_INJECT,
    META_INJECT_PROPERTIES,
    PropertyInjectionMeta
} from './Types';

export function Injectable(dependencies: Token[] = []) {
    return function <T extends Constructor>(target: T): T {
        (target as any)[META_DEPENDENCIES] = dependencies;
        return target;
    };
}

export function NeedInject() {
    return function <T extends Constructor>(target: T): T {
        (target as any)[META_NEED_INJECT] = true;
        return target;
    };
}

export function InjectProperty(token: Token): PropertyDecorator {
    return function (target: object, propertyKey: string | symbol): void {
        const ctor = target.constructor as Record<string, any>;

        if (!Object.prototype.hasOwnProperty.call(ctor, META_INJECT_PROPERTIES)) {
            ctor[META_INJECT_PROPERTIES] = ctor[META_INJECT_PROPERTIES]
                ? [...ctor[META_INJECT_PROPERTIES]]
                : [];
        }

        ctor[META_INJECT_PROPERTIES].push({
            propertyKey: String(propertyKey),
            token
        });
    };
}

export function getDependencies(target: Constructor): Token[] {
    return (target as any)[META_DEPENDENCIES] ?? [];
}

export function needsInjection(target: Constructor): boolean {
    return (target as any)[META_NEED_INJECT] === true;
}

export function getInjectProperties(target: Constructor): PropertyInjectionMeta[] {
    return (target as Record<string, any>)[META_INJECT_PROPERTIES] ?? [];
}
