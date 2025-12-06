/**
 * MiniDI ContainerBuilder
 */

import { Constructor, Token, Lifetime } from './Types';
import { Container } from './Container';

export class ContainerBuilder {
    private readonly container = new Container();

    register<T>(
        token: Token<T>,
        options?: {
            lifetime?: Lifetime;
            useClass?: Constructor<T>;
            useFactory?: (container: Container) => T;
            useValue?: T;
        }
    ): this {
        this.container.register(token, options);
        return this;
    }

    registerSingleton<T>(token: Token<T>, useClass?: Constructor<T>): this {
        this.container.registerSingleton(token, useClass);
        return this;
    }

    registerTransient<T>(token: Token<T>, useClass?: Constructor<T>): this {
        this.container.registerTransient(token, useClass);
        return this;
    }

    registerInstance<T>(token: Token<T>, instance: T): this {
        this.container.registerInstance(token, instance);
        return this;
    }

    registerFactory<T>(
        token: Token<T>,
        factory: (container: Container) => T,
        lifetime: Lifetime = Lifetime.Singleton
    ): this {
        this.container.registerFactory(token, factory, lifetime);
        return this;
    }

    build(): Container {
        return this.container;
    }
}

export function createContainer(configurator: (builder: ContainerBuilder) => void): Container {
    const builder = new ContainerBuilder();
    configurator(builder);
    return builder.build();
}
