/**
 * MiniDI Container
 */

import {
    Constructor,
    Token,
    Registration,
    Lifetime,
    IResolver,
    InjectionToken,
    isInitializable,
    isStartable,
    isDisposable
} from './Types';
import { getDependencies, needsInjection, getInjectProperties } from './Decorators';
import { Logger } from './Logger';

export class Container implements IResolver {
    private readonly registrations = new Map<Token, Registration>();
    private readonly resolving = new Set<Token>();

    register<T>(
        token: Token<T>,
        options: {
            lifetime?: Lifetime;
            useClass?: Constructor<T>;
            useFactory?: (container: Container) => T;
            useValue?: T;
        } = {}
    ): this {
        const lifetime = options.lifetime ?? Lifetime.Singleton;
        const name = this.getTokenName(token);

        if (options.useValue !== undefined) {
            this.registrations.set(token, {
                lifetime: Lifetime.Singleton,
                factory: () => options.useValue as T,
                instance: options.useValue
            });
            Logger.log(`Registered instance: ${name}`);
            return this;
        }

        if (options.useFactory) {
            this.registrations.set(token, { lifetime, factory: options.useFactory });
            Logger.log(`Registered factory: ${name} (${Lifetime[lifetime]})`);
            return this;
        }

        const targetClass = options.useClass ?? (token as Constructor<T>);

        if (typeof targetClass !== 'function') {
            throw new Error(`[MiniDI] Cannot register ${name}: provide useClass, useFactory, or useValue`);
        }

        const dependencies = getDependencies(targetClass);

        this.registrations.set(token, {
            lifetime,
            factory: (container: Container) => {
                const resolvedDeps = dependencies.map(dep => container.resolve(dep));
                return new targetClass(...resolvedDeps);
            }
        });

        Logger.log(`Registered: ${name} (${Lifetime[lifetime]})${dependencies.length ? ` [deps: ${dependencies.length}]` : ''}`);
        return this;
    }

    registerSingleton<T>(token: Token<T>, useClass?: Constructor<T>): this {
        return this.register(token, { lifetime: Lifetime.Singleton, useClass });
    }

    registerTransient<T>(token: Token<T>, useClass?: Constructor<T>): this {
        return this.register(token, { lifetime: Lifetime.Transient, useClass });
    }

    registerInstance<T>(token: Token<T>, instance: T): this {
        return this.register(token, { useValue: instance });
    }

    registerFactory<T>(
        token: Token<T>,
        factory: (container: Container) => T,
        lifetime: Lifetime = Lifetime.Singleton
    ): this {
        return this.register(token, { useFactory: factory, lifetime });
    }

    resolve<T>(token: Token<T>): T {
        const registration = this.registrations.get(token);
        const name = this.getTokenName(token);

        if (!registration) {
            Logger.error(`Not registered: ${name}`);
            throw new Error(`[MiniDI] ${name} is not registered`);
        }

        if (registration.lifetime === Lifetime.Singleton && registration.instance !== undefined) {
            return registration.instance;
        }

        if (this.resolving.has(token)) {
            Logger.error(`Circular dependency: ${name}`);
            throw new Error(`[MiniDI] Circular dependency: ${name}`);
        }

        this.resolving.add(token);

        try {
            Logger.log(`Resolving: ${name}`);
            const instance = registration.factory(this);

            if (registration.lifetime === Lifetime.Singleton) {
                registration.instance = instance;
            }

            return instance;
        } finally {
            this.resolving.delete(token);
        }
    }

    tryResolve<T>(token: Token<T>): T | null {
        try {
            return this.resolve(token);
        } catch {
            return null;
        }
    }

    isRegistered<T>(token: Token<T>): boolean {
        return this.registrations.has(token);
    }

    injectInto(instance: object): void {
        const constructor = instance.constructor as Constructor;
        const properties = getInjectProperties(constructor);

        if (properties.length > 0) {
            Logger.log(`Injecting ${properties.length} props into: ${constructor.name}`);
        }

        for (const { propertyKey, token } of properties) {
            (instance as any)[propertyKey] = this.resolve(token);
        }
    }

    shouldInject(instance: object): boolean {
        return needsInjection(instance.constructor as Constructor);
    }

    getAllSingletons(): any[] {
        const singletons: any[] = [];
        for (const [, registration] of this.registrations) {
            if (registration.lifetime === Lifetime.Singleton && registration.instance !== undefined) {
                singletons.push(registration.instance);
            }
        }
        return singletons;
    }

    resolveAll(): void {
        for (const [token, registration] of this.registrations) {
            if (registration.lifetime === Lifetime.Singleton && registration.instance === undefined) {
                this.resolve(token);
            }
        }
    }

    initializeAll(): void {
        Logger.trackCall('Container.initializeAll');

        const singletons = this.getAllSingletons();
        let count = 0;

        for (const instance of singletons) {
            if (isInitializable(instance)) {
                const name = instance.constructor?.name ?? 'Unknown';
                Logger.trackCall(`${name}.onInitialize`);
                instance.onInitialize();
                count++;
            }
        }

        Logger.log(`Initialized ${count} services`);
    }

    startAll(): void {
        Logger.trackCall('Container.startAll');

        const singletons = this.getAllSingletons();
        let count = 0;

        for (const instance of singletons) {
            if (isStartable(instance)) {
                const name = instance.constructor?.name ?? 'Unknown';
                Logger.trackCall(`${name}.onContainerStart`);
                instance.onContainerStart();
                count++;
            }
        }

        Logger.log(`Started ${count} services`);
    }

    disposeAll(): void {
        Logger.trackCall('Container.disposeAll');

        const singletons = this.getAllSingletons().reverse();
        let count = 0;

        for (const instance of singletons) {
            if (isDisposable(instance)) {
                const name = instance.constructor?.name ?? 'Unknown';
                Logger.trackCall(`${name}.onDispose`);
                instance.onDispose();
                count++;
            }
        }

        Logger.log(`Disposed ${count} services`);
    }

    private getTokenName(token: Token): string {
        if (token instanceof InjectionToken) {
            return token.toString();
        }
        return (token as Constructor).name ?? 'Unknown';
    }
}
