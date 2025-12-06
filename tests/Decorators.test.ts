/**
 * Decorators Tests
 */

import { TestRunner, expect } from './TestRunner';
import {
    Injectable,
    NeedInject,
    InjectProperty,
    getDependencies,
    needsInjection,
    getInjectProperties
} from '../Decorators';
import { InjectionToken } from '../Types';

const runner = new TestRunner();

// Test classes
class ServiceA {}
class ServiceB {}
class ServiceC {}

// ============================================================================
// @Injectable TESTS
// ============================================================================

runner.describe('@Injectable Decorator', () => {
    runner.it('should store empty dependencies', () => {
        @Injectable([])
        class NoDepService {}

        const deps = getDependencies(NoDepService);
        expect(deps).toHaveLength(0);
    });

    runner.it('should store single dependency', () => {
        @Injectable([ServiceA])
        class SingleDepService {}

        const deps = getDependencies(SingleDepService);
        expect(deps).toHaveLength(1);
        expect(deps[0]).toBe(ServiceA);
    });

    runner.it('should store multiple dependencies', () => {
        @Injectable([ServiceA, ServiceB, ServiceC])
        class MultiDepService {}

        const deps = getDependencies(MultiDepService);
        expect(deps).toHaveLength(3);
        expect(deps[0]).toBe(ServiceA);
        expect(deps[1]).toBe(ServiceB);
        expect(deps[2]).toBe(ServiceC);
    });

    runner.it('should work with InjectionToken', () => {
        const TOKEN = new InjectionToken<string>('Config');

        @Injectable([TOKEN, ServiceA])
        class TokenDepService {}

        const deps = getDependencies(TokenDepService);
        expect(deps).toHaveLength(2);
        expect(deps[0]).toBe(TOKEN);
        expect(deps[1]).toBe(ServiceA);
    });

    runner.it('should return empty array for undecorated class', () => {
        class PlainClass {}

        const deps = getDependencies(PlainClass);
        expect(deps).toHaveLength(0);
    });
});

// ============================================================================
// @NeedInject TESTS
// ============================================================================

runner.describe('@NeedInject Decorator', () => {
    runner.it('should mark class for injection', () => {
        @NeedInject()
        class MarkedClass {}

        expect(needsInjection(MarkedClass)).toBeTruthy();
    });

    runner.it('should return false for unmarked class', () => {
        class UnmarkedClass {}

        expect(needsInjection(UnmarkedClass)).toBeFalsy();
    });

    runner.it('should work with @Injectable', () => {
        @NeedInject()
        @Injectable([ServiceA])
        class BothDecorators {}

        expect(needsInjection(BothDecorators)).toBeTruthy();
        expect(getDependencies(BothDecorators)).toHaveLength(1);
    });
});

// ============================================================================
// @InjectProperty TESTS
// ============================================================================

runner.describe('@InjectProperty Decorator', () => {
    runner.it('should store single property injection', () => {
        class TestClass {
            @InjectProperty(ServiceA)
            serviceA!: ServiceA;
        }

        const props = getInjectProperties(TestClass);
        expect(props).toHaveLength(1);
        expect(props[0].propertyKey).toBe('serviceA');
        expect(props[0].token).toBe(ServiceA);
    });

    runner.it('should store multiple property injections', () => {
        class TestClass {
            @InjectProperty(ServiceA)
            serviceA!: ServiceA;

            @InjectProperty(ServiceB)
            serviceB!: ServiceB;

            @InjectProperty(ServiceC)
            serviceC!: ServiceC;
        }

        const props = getInjectProperties(TestClass);
        expect(props).toHaveLength(3);
    });

    runner.it('should work with InjectionToken', () => {
        const CONFIG = new InjectionToken<object>('Config');

        class TestClass {
            @InjectProperty(CONFIG)
            config!: object;
        }

        const props = getInjectProperties(TestClass);
        expect(props).toHaveLength(1);
        expect(props[0].token).toBe(CONFIG);
    });

    runner.it('should return empty array for class without injections', () => {
        class PlainClass {
            value = 42;
        }

        const props = getInjectProperties(PlainClass);
        expect(props).toHaveLength(0);
    });

    runner.it('should work with private properties', () => {
        class TestClass {
            @InjectProperty(ServiceA)
            private _service!: ServiceA;
        }

        const props = getInjectProperties(TestClass);
        expect(props).toHaveLength(1);
        expect(props[0].propertyKey).toBe('_service');
    });
});

// ============================================================================
// COMBINED DECORATOR TESTS
// ============================================================================

runner.describe('Combined Decorators', () => {
    runner.it('should support all decorators on one class', () => {
        @NeedInject()
        @Injectable([ServiceA])
        class FullyDecoratedClass {
            @InjectProperty(ServiceB)
            serviceB!: ServiceB;

            @InjectProperty(ServiceC)
            serviceC!: ServiceC;

            constructor(public serviceA: ServiceA) {}
        }

        expect(needsInjection(FullyDecoratedClass)).toBeTruthy();
        expect(getDependencies(FullyDecoratedClass)).toHaveLength(1);
        expect(getInjectProperties(FullyDecoratedClass)).toHaveLength(2);
    });

    runner.it('should not interfere between different classes', () => {
        @Injectable([ServiceA])
        class ClassOne {}

        @Injectable([ServiceB, ServiceC])
        class ClassTwo {}

        expect(getDependencies(ClassOne)).toHaveLength(1);
        expect(getDependencies(ClassTwo)).toHaveLength(2);
    });
});

export { runner };
