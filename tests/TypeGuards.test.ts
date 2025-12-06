/**
 * Type Guards Tests
 */

import { TestRunner, expect } from './TestRunner';
import {
    INITIALIZABLE,
    STARTABLE,
    TICKABLE,
    FIXED_TICKABLE,
    LATE_TICKABLE,
    DISPOSABLE,
    isInitializable,
    isStartable,
    isTickable,
    isFixedTickable,
    isLateTickable,
    isDisposable,
    IInitializable,
    IStartable,
    ITickable,
    IFixedTickable,
    ILateTickable,
    IDisposable
} from '../Types';

const runner = new TestRunner();

// Test implementations
class InitializableImpl implements IInitializable {
    [INITIALIZABLE] = true as const;
    onInitialize(): void {}
}

class StartableImpl implements IStartable {
    [STARTABLE] = true as const;
    onContainerStart(): void {}
}

class TickableImpl implements ITickable {
    [TICKABLE] = true as const;
    onTick(dt: number): void {}
}

class FixedTickableImpl implements IFixedTickable {
    [FIXED_TICKABLE] = true as const;
    onFixedTick(dt: number): void {}
}

class LateTickableImpl implements ILateTickable {
    [LATE_TICKABLE] = true as const;
    onLateTick(dt: number): void {}
}

class DisposableImpl implements IDisposable {
    [DISPOSABLE] = true as const;
    onDispose(): void {}
}

class PlainClass {
    someMethod(): void {}
}

// Class with methods but no markers
class FakeInitializable {
    onInitialize(): void {}
}

class FakeStartable {
    start(): void {} // Cocos-like
    onContainerStart(): void {}
}

// ============================================================================
// isInitializable TESTS
// ============================================================================

runner.describe('isInitializable', () => {
    runner.it('should return true for valid implementation', () => {
        const obj = new InitializableImpl();
        expect(isInitializable(obj)).toBeTruthy();
    });

    runner.it('should return false for plain object', () => {
        const obj = new PlainClass();
        expect(isInitializable(obj)).toBeFalsy();
    });

    runner.it('should return false for object with method but no marker', () => {
        const obj = new FakeInitializable();
        expect(isInitializable(obj)).toBeFalsy();
    });

    runner.it('should return false for null', () => {
        expect(isInitializable(null)).toBeFalsy();
    });

    runner.it('should return false for undefined', () => {
        expect(isInitializable(undefined)).toBeFalsy();
    });

    runner.it('should return false for primitives', () => {
        expect(isInitializable(42)).toBeFalsy();
        expect(isInitializable('string')).toBeFalsy();
        expect(isInitializable(true)).toBeFalsy();
    });
});

// ============================================================================
// isStartable TESTS
// ============================================================================

runner.describe('isStartable', () => {
    runner.it('should return true for valid implementation', () => {
        const obj = new StartableImpl();
        expect(isStartable(obj)).toBeTruthy();
    });

    runner.it('should return false for Cocos-like Component', () => {
        // This is the key test - Cocos Components have start() but shouldn't match
        const obj = new FakeStartable();
        expect(isStartable(obj)).toBeFalsy();
    });

    runner.it('should return false for plain object', () => {
        const obj = new PlainClass();
        expect(isStartable(obj)).toBeFalsy();
    });

    runner.it('should return false for null', () => {
        expect(isStartable(null)).toBeFalsy();
    });
});

// ============================================================================
// isTickable TESTS
// ============================================================================

runner.describe('isTickable', () => {
    runner.it('should return true for valid implementation', () => {
        const obj = new TickableImpl();
        expect(isTickable(obj)).toBeTruthy();
    });

    runner.it('should return false for plain object', () => {
        const obj = new PlainClass();
        expect(isTickable(obj)).toBeFalsy();
    });

    runner.it('should return false for null', () => {
        expect(isTickable(null)).toBeFalsy();
    });
});

// ============================================================================
// isFixedTickable TESTS
// ============================================================================

runner.describe('isFixedTickable', () => {
    runner.it('should return true for valid implementation', () => {
        const obj = new FixedTickableImpl();
        expect(isFixedTickable(obj)).toBeTruthy();
    });

    runner.it('should return false for regular tickable', () => {
        const obj = new TickableImpl();
        expect(isFixedTickable(obj)).toBeFalsy();
    });

    runner.it('should return false for plain object', () => {
        const obj = new PlainClass();
        expect(isFixedTickable(obj)).toBeFalsy();
    });
});

// ============================================================================
// isLateTickable TESTS
// ============================================================================

runner.describe('isLateTickable', () => {
    runner.it('should return true for valid implementation', () => {
        const obj = new LateTickableImpl();
        expect(isLateTickable(obj)).toBeTruthy();
    });

    runner.it('should return false for regular tickable', () => {
        const obj = new TickableImpl();
        expect(isLateTickable(obj)).toBeFalsy();
    });

    runner.it('should return false for plain object', () => {
        const obj = new PlainClass();
        expect(isLateTickable(obj)).toBeFalsy();
    });
});

// ============================================================================
// isDisposable TESTS
// ============================================================================

runner.describe('isDisposable', () => {
    runner.it('should return true for valid implementation', () => {
        const obj = new DisposableImpl();
        expect(isDisposable(obj)).toBeTruthy();
    });

    runner.it('should return false for plain object', () => {
        const obj = new PlainClass();
        expect(isDisposable(obj)).toBeFalsy();
    });

    runner.it('should return false for null', () => {
        expect(isDisposable(null)).toBeFalsy();
    });
});

// ============================================================================
// MULTIPLE INTERFACES TESTS
// ============================================================================

runner.describe('Multiple Interfaces', () => {
    runner.it('should support multiple lifecycle interfaces', () => {
        class FullLifecycle implements IInitializable, IStartable, IDisposable {
            [INITIALIZABLE] = true as const;
            [STARTABLE] = true as const;
            [DISPOSABLE] = true as const;

            onInitialize(): void {}
            onContainerStart(): void {}
            onDispose(): void {}
        }

        const obj = new FullLifecycle();

        expect(isInitializable(obj)).toBeTruthy();
        expect(isStartable(obj)).toBeTruthy();
        expect(isDisposable(obj)).toBeTruthy();
        expect(isTickable(obj)).toBeFalsy();
    });

    runner.it('should support all tick interfaces', () => {
        class AllTicks implements ITickable, IFixedTickable, ILateTickable {
            [TICKABLE] = true as const;
            [FIXED_TICKABLE] = true as const;
            [LATE_TICKABLE] = true as const;

            onTick(dt: number): void {}
            onFixedTick(dt: number): void {}
            onLateTick(dt: number): void {}
        }

        const obj = new AllTicks();

        expect(isTickable(obj)).toBeTruthy();
        expect(isFixedTickable(obj)).toBeTruthy();
        expect(isLateTickable(obj)).toBeTruthy();
    });
});

// ============================================================================
// SYMBOL STABILITY TESTS
// ============================================================================

runner.describe('Symbol Stability', () => {
    runner.it('should use Symbol.for for cross-module compatibility', () => {
        // Symbol.for returns same symbol for same key
        const sym1: symbol = Symbol.for('MiniDI:Initializable');
        const sym2: symbol = Symbol.for('MiniDI:Initializable');
        const init: symbol = INITIALIZABLE;

        expect(sym1 === sym2).toBeTruthy();
        expect(sym1 === init).toBeTruthy();
    });

    runner.it('should work with dynamically created objects', () => {
        const obj: any = {};
        obj[INITIALIZABLE] = true;
        obj.onInitialize = () => {};

        expect(isInitializable(obj)).toBeTruthy();
    });
});

export { runner };
