/**
 * ContainerBuilder Tests
 */

import { TestRunner, expect } from './TestRunner';
import { ContainerBuilder, createContainer } from '../ContainerBuilder';
import { Container } from '../Container';
import { Injectable } from '../Decorators';
import { Lifetime, InjectionToken } from '../Types';
import { Logger } from '../Logger';

Logger.enabled = false;

const runner = new TestRunner();

// Test services
@Injectable([])
class ServiceA {
    value = 'A';
}

@Injectable([ServiceA])
class ServiceB {
    constructor(public a: ServiceA) {}
}

@Injectable([])
class ServiceC {
    value = 'C';
}

// ============================================================================
// BUILDER BASIC TESTS
// ============================================================================

runner.describe('ContainerBuilder Basic', () => {
    runner.it('should create empty container', () => {
        const builder = new ContainerBuilder();
        const container = builder.build();

        expect(container).toBeInstanceOf(Container);
    });

    runner.it('should register singleton', () => {
        const builder = new ContainerBuilder();
        builder.registerSingleton(ServiceA);
        const container = builder.build();

        expect(container.isRegistered(ServiceA)).toBeTruthy();
    });

    runner.it('should register transient', () => {
        const builder = new ContainerBuilder();
        builder.registerTransient(ServiceA);
        const container = builder.build();

        expect(container.isRegistered(ServiceA)).toBeTruthy();
    });

    runner.it('should register instance', () => {
        const instance = new ServiceA();
        instance.value = 'custom';

        const builder = new ContainerBuilder();
        builder.registerInstance(ServiceA, instance);
        const container = builder.build();

        const resolved = container.resolve(ServiceA);
        expect(resolved.value).toBe('custom');
    });

    runner.it('should register factory', () => {
        const builder = new ContainerBuilder();
        builder.registerFactory(ServiceA, () => {
            const s = new ServiceA();
            s.value = 'factory';
            return s;
        });
        const container = builder.build();

        const resolved = container.resolve(ServiceA);
        expect(resolved.value).toBe('factory');
    });
});

// ============================================================================
// FLUENT API TESTS
// ============================================================================

runner.describe('ContainerBuilder Fluent API', () => {
    runner.it('should support method chaining', () => {
        const container = new ContainerBuilder()
            .registerSingleton(ServiceA)
            .registerSingleton(ServiceB)
            .registerSingleton(ServiceC)
            .build();

        expect(container.isRegistered(ServiceA)).toBeTruthy();
        expect(container.isRegistered(ServiceB)).toBeTruthy();
        expect(container.isRegistered(ServiceC)).toBeTruthy();
    });

    runner.it('should support mixed registrations', () => {
        const instance = new ServiceC();

        const container = new ContainerBuilder()
            .registerSingleton(ServiceA)
            .registerTransient(ServiceB)
            .registerInstance(ServiceC, instance)
            .build();

        expect(container.isRegistered(ServiceA)).toBeTruthy();
        expect(container.isRegistered(ServiceB)).toBeTruthy();
        expect(container.isRegistered(ServiceC)).toBeTruthy();
    });
});

// ============================================================================
// REGISTER WITH OPTIONS TESTS
// ============================================================================

runner.describe('ContainerBuilder register()', () => {
    runner.it('should register with useClass', () => {
        interface IService {
            getValue(): string;
        }

        @Injectable([])
        class ServiceImpl implements IService {
            getValue(): string {
                return 'impl';
            }
        }

        const TOKEN = new InjectionToken<IService>('IService');

        const container = new ContainerBuilder()
            .register(TOKEN, { useClass: ServiceImpl })
            .build();

        const resolved = container.resolve(TOKEN);
        expect(resolved.getValue()).toBe('impl');
    });

    runner.it('should register with useValue', () => {
        const CONFIG = new InjectionToken<object>('Config');

        const container = new ContainerBuilder()
            .register(CONFIG, { useValue: { debug: true } })
            .build();

        const resolved = container.resolve(CONFIG);
        expect((resolved as any).debug).toBeTruthy();
    });

    runner.it('should register with useFactory', () => {
        const container = new ContainerBuilder()
            .register(ServiceA, {
                useFactory: () => {
                    const s = new ServiceA();
                    s.value = 'from-factory';
                    return s;
                }
            })
            .build();

        const resolved = container.resolve(ServiceA);
        expect(resolved.value).toBe('from-factory');
    });

    runner.it('should register with lifetime option', () => {
        let count = 0;

        const container = new ContainerBuilder()
            .register(ServiceA, {
                lifetime: Lifetime.Transient,
                useFactory: () => {
                    count++;
                    return new ServiceA();
                }
            })
            .build();

        container.resolve(ServiceA);
        container.resolve(ServiceA);

        expect(count).toBe(2);
    });
});

// ============================================================================
// createContainer HELPER TESTS
// ============================================================================

runner.describe('createContainer Helper', () => {
    runner.it('should create container with configuration', () => {
        const container = createContainer(builder => {
            builder.registerSingleton(ServiceA);
            builder.registerSingleton(ServiceB);
        });

        expect(container).toBeInstanceOf(Container);
        expect(container.isRegistered(ServiceA)).toBeTruthy();
        expect(container.isRegistered(ServiceB)).toBeTruthy();
    });

    runner.it('should resolve dependencies correctly', () => {
        const container = createContainer(builder => {
            builder.registerSingleton(ServiceA);
            builder.registerSingleton(ServiceB);
        });

        const serviceB = container.resolve(ServiceB);
        expect(serviceB.a).toBeInstanceOf(ServiceA);
    });
});

// ============================================================================
// REAL WORLD PATTERN TESTS
// ============================================================================

runner.describe('ContainerBuilder Real World Patterns', () => {
    runner.it('should support LifetimeScope-like configuration', () => {
        // Simulating what happens in LifetimeScope.configure()
        const gameProvider = { name: 'GameProvider' };

        const container = createContainer(builder => {
            // Instance (already created)
            builder.registerInstance('GameProvider' as any, gameProvider);

            // Services
            builder.registerSingleton(ServiceA);
            builder.registerSingleton(ServiceB);

            // Factory with container access
            builder.registerFactory(ServiceC, (c) => {
                const a = c.resolve(ServiceA);
                const s = new ServiceC();
                s.value = a.value + '-derived';
                return s;
            });
        });

        expect(container.resolve(ServiceC).value).toBe('A-derived');
    });
});

export { runner };
