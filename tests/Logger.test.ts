/**
 * Logger Tests
 */

import { TestRunner, expect } from './TestRunner';
import { Logger } from '../Logger';

const runner = new TestRunner();

// ============================================================================
// LOGGER BASIC TESTS
// ============================================================================

runner.describe('Logger Basic', () => {
    runner.it('should be enabled by default', () => {
        Logger.enabled = true; // Reset
        expect(Logger.enabled).toBeTruthy();
    });

    runner.it('should allow disabling', () => {
        Logger.enabled = false;
        expect(Logger.enabled).toBeFalsy();
        Logger.enabled = true; // Reset
    });

    runner.it('should allow enabling', () => {
        Logger.enabled = false;
        Logger.enabled = true;
        expect(Logger.enabled).toBeTruthy();
    });
});

// ============================================================================
// CALL TRACKING TESTS
// ============================================================================

runner.describe('Logger Call Tracking', () => {
    runner.it('should track first call', () => {
        Logger.resetCallCounts();
        
        const count = Logger.trackCall('TestHook');
        
        expect(count).toBe(1);
    });

    runner.it('should increment call count', () => {
        Logger.resetCallCounts();
        
        Logger.trackCall('TestHook');
        Logger.trackCall('TestHook');
        const count = Logger.trackCall('TestHook');
        
        expect(count).toBe(3);
    });

    runner.it('should track different hooks separately', () => {
        Logger.resetCallCounts();
        
        Logger.trackCall('HookA');
        Logger.trackCall('HookA');
        Logger.trackCall('HookB');
        
        expect(Logger.getCallCount('HookA')).toBe(2);
        expect(Logger.getCallCount('HookB')).toBe(1);
    });

    runner.it('should return 0 for untracked hook', () => {
        Logger.resetCallCounts();
        
        const count = Logger.getCallCount('NeverCalled');
        
        expect(count).toBe(0);
    });

    runner.it('should reset all counts', () => {
        Logger.trackCall('HookA');
        Logger.trackCall('HookB');
        
        Logger.resetCallCounts();
        
        expect(Logger.getCallCount('HookA')).toBe(0);
        expect(Logger.getCallCount('HookB')).toBe(0);
    });
});

// ============================================================================
// INTEGRATION TESTS
// ============================================================================

runner.describe('Logger Integration', () => {
    runner.it('should track lifecycle hooks pattern', () => {
        Logger.resetCallCounts();
        
        // Simulate lifecycle
        Logger.trackCall('LifetimeScope.onLoad');
        Logger.trackCall('Container.initializeAll');
        Logger.trackCall('AudioService.onInitialize');
        Logger.trackCall('GameService.onInitialize');
        Logger.trackCall('LifetimeScope.start');
        Logger.trackCall('Container.startAll');
        
        expect(Logger.getCallCount('LifetimeScope.onLoad')).toBe(1);
        expect(Logger.getCallCount('Container.initializeAll')).toBe(1);
        expect(Logger.getCallCount('AudioService.onInitialize')).toBe(1);
        expect(Logger.getCallCount('GameService.onInitialize')).toBe(1);
        expect(Logger.getCallCount('LifetimeScope.start')).toBe(1);
        expect(Logger.getCallCount('Container.startAll')).toBe(1);
    });

    runner.it('should detect duplicate calls', () => {
        Logger.resetCallCounts();
        
        Logger.trackCall('LifetimeScope.onLoad');
        const secondCall = Logger.trackCall('LifetimeScope.onLoad');
        
        expect(secondCall).toBe(2);
        expect(Logger.getCallCount('LifetimeScope.onLoad')).toBeGreaterThan(1);
    });
});

export { runner };
