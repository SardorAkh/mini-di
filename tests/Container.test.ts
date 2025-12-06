/**
 * Container Tests
 */

import { TestRunner, expect } from './TestRunner';
import { Container } from '../Container';
import { Injectable, getDependencies } from '../Decorators';
import { 
    Lifetime, 
    InjectionToken,
    INITIALIZABLE,
    STARTABLE,
    DISPOSABLE,
    IInitializable,
    IStartable,
    IDisposable
} from '../Types';
import { Logger } from '../Logger';

// Disable logging for tests
Logger.enabled = false;

const runner = new TestRunner();

// Test services
@Injectable([])
class SimpleService {
    value = 42;
}

@Injectable([SimpleService])
class DependentService {
    constructor(public simple: SimpleService) {}
}

@Injectable([])
class InitializableService implements IInitializable {
    [INITIALIZABLE] = true as const;
    initialized = false;

    onInitialize(): void {
        this.initialized = true;
    }
}

@Injectable([])
class StartableService implements IStartable {
    [STARTABLE] = true as const;
    started = false;

    onContainerStart(): void {
        this.started = true;
    }
}

@Injectable([])
class DisposableService implements IDisposable {
    [DISPOSABLE] = true as const;
    disposed = false;

    onDispose(): void {
        this.disposed = true;
    }
}

@Injectable([])
class CounterService {
    static instanceCount = 0;
    id: number;

    constructor() {
        this.id = ++CounterService.instanceCount;
    }
}

// ============================================================================
// REGISTRATION TESTS
// ============================================================================

runner.describe('Container Registration', () => {
    runner.it('should register singleton', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        
        expect(container.isRegistered(SimpleService)).toBeTruthy();
    });

    runner.it('should register transient', () => {
        const container = new Container();
        container.registerTransient(SimpleService);
        
        expect(container.isRegistered(SimpleService)).toBeTruthy();
    });

    runner.it('should register instance', () => {
        const container = new Container();
        const instance = new SimpleService();
        instance.value = 100;
        
        container.registerInstance(SimpleService, instance);
        
        const resolved = container.resolve(SimpleService);
        expect(resolved.value).toBe(100);
    });

    runner.it('should register factory', () => {
        const container = new Container();
        container.registerFactory(SimpleService, () => {
            const s = new SimpleService();
            s.value = 999;
            return s;
        });
        
        const resolved = container.resolve(SimpleService);
        expect(resolved.value).toBe(999);
    });

    runner.it('should register with InjectionToken', () => {
        const TOKEN = new InjectionToken<SimpleService>('MyToken');
        const container = new Container();
        
        container.registerSingleton(TOKEN, SimpleService);
        
        expect(container.isRegistered(TOKEN)).toBeTruthy();
        const resolved = container.resolve(TOKEN);
        expect(resolved.value).toBe(42);
    });

    runner.it('should support fluent registration', () => {
        const container = new Container();
        
        container
            .registerSingleton(SimpleService)
            .registerSingleton(DependentService);
        
        expect(container.isRegistered(SimpleService)).toBeTruthy();
        expect(container.isRegistered(DependentService)).toBeTruthy();
    });
});

// ============================================================================
// RESOLUTION TESTS
// ============================================================================

runner.describe('Container Resolution', () => {
    runner.it('should resolve registered service', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        
        const resolved = container.resolve(SimpleService);
        
        expect(resolved).toBeInstanceOf(SimpleService);
        expect(resolved.value).toBe(42);
    });

    runner.it('should resolve with dependencies', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        container.registerSingleton(DependentService);
        
        const resolved = container.resolve(DependentService);
        
        expect(resolved).toBeInstanceOf(DependentService);
        expect(resolved.simple).toBeInstanceOf(SimpleService);
    });

    runner.it('should throw on unregistered token', () => {
        const container = new Container();
        
        expect(() => container.resolve(SimpleService)).toThrow('not registered');
    });

    runner.it('should return null with tryResolve on unregistered', () => {
        const container = new Container();
        
        const result = container.tryResolve(SimpleService);
        
        expect(result).toBeNull();
    });

    runner.it('should return instance with tryResolve on registered', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        
        const result = container.tryResolve(SimpleService);
        
        expect(result).toBeInstanceOf(SimpleService);
    });
});

// ============================================================================
// LIFETIME TESTS
// ============================================================================

runner.describe('Container Lifetime', () => {
    runner.it('should return same instance for singleton', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        
        const first = container.resolve(SimpleService);
        const second = container.resolve(SimpleService);
        
        expect(first).toBe(second);
    });

    runner.it('should return new instance for transient', () => {
        CounterService.instanceCount = 0;
        const container = new Container();
        container.registerTransient(CounterService);
        
        const first = container.resolve(CounterService);
        const second = container.resolve(CounterService);
        
        expect(first.id).toBe(1);
        expect(second.id).toBe(2);
        expect(first).toBe(first); // sanity check
    });

    runner.it('should cache singleton from factory', () => {
        let callCount = 0;
        const container = new Container();
        container.registerFactory(SimpleService, () => {
            callCount++;
            return new SimpleService();
        }, Lifetime.Singleton);
        
        container.resolve(SimpleService);
        container.resolve(SimpleService);
        
        expect(callCount).toBe(1);
    });

    runner.it('should call factory each time for transient', () => {
        let callCount = 0;
        const container = new Container();
        container.registerFactory(SimpleService, () => {
            callCount++;
            return new SimpleService();
        }, Lifetime.Transient);
        
        container.resolve(SimpleService);
        container.resolve(SimpleService);
        
        expect(callCount).toBe(2);
    });
});

// ============================================================================
// CIRCULAR DEPENDENCY TESTS
// ============================================================================

runner.describe('Container Circular Dependencies', () => {
    runner.it('should detect circular dependency', () => {
        // Manual setup for circular deps (decorators can't express this)
        const container = new Container();
        
        container.register(SimpleService, {
            useFactory: (c) => {
                c.resolve(SimpleService); // Self-reference
                return new SimpleService();
            }
        });
        
        expect(() => container.resolve(SimpleService)).toThrow('Circular');
    });
});

// ============================================================================
// LIFECYCLE TESTS
// ============================================================================

runner.describe('Container Lifecycle', () => {
    runner.it('should call onInitialize on initializeAll', () => {
        const container = new Container();
        container.registerSingleton(InitializableService);
        
        container.initializeAll();
        
        const service = container.resolve(InitializableService);
        expect(service.initialized).toBeTruthy();
    });

    runner.it('should call onContainerStart on startAll', () => {
        const container = new Container();
        container.registerSingleton(StartableService);
        
        container.startAll();
        
        const service = container.resolve(StartableService);
        expect(service.started).toBeTruthy();
    });

    runner.it('should call onDispose on disposeAll', () => {
        const container = new Container();
        container.registerSingleton(DisposableService);
        
        // Need to resolve first to create instance
        const service = container.resolve(DisposableService);
        container.disposeAll();
        
        expect(service.disposed).toBeTruthy();
    });

    runner.it('should not call lifecycle on services without markers', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        
        // Should not throw
        container.initializeAll();
        container.startAll();
        container.disposeAll();
        
        expect(true).toBeTruthy();
    });

    runner.it('should get all singletons', () => {
        const container = new Container();
        container.registerSingleton(SimpleService);
        container.registerSingleton(InitializableService);
        container.registerTransient(CounterService);
        
        const singletons = container.getAllSingletons();
        
        expect(singletons).toHaveLength(2);
    });
});

// ============================================================================
// INJECTION TOKEN TESTS
// ============================================================================

runner.describe('InjectionToken', () => {
    runner.it('should have correct toString', () => {
        const token = new InjectionToken<string>('MyConfig');
        
        expect(token.toString()).toBe('InjectionToken(MyConfig)');
    });

    runner.it('should work as registration key', () => {
        const CONFIG = new InjectionToken<{ url: string }>('Config');
        const container = new Container();
        
        container.registerInstance(CONFIG, { url: 'https://api.test.com' });
        
        const config = container.resolve(CONFIG);
        expect(config.url).toBe('https://api.test.com');
    });

    runner.it('should allow interface implementation swap', () => {
        interface ILogger {
            log(msg: string): string;
        }
        
        const LOGGER = new InjectionToken<ILogger>('Logger');
        const container = new Container();
        
        container.registerFactory(LOGGER, () => ({
            log: (msg: string) => `[TEST] ${msg}`
        }));
        
        const logger = container.resolve(LOGGER);
        expect(logger.log('hello')).toBe('[TEST] hello');
    });
});

export { runner };
