/**
 * MiniDI - Lightweight DI Container for Cocos Creator
 *
 * Inspired by VContainer and Zenject, optimized for Playable Ads.
 * No reflect-metadata required.
 */

export type {
    Constructor,
    Token,
    Factory,
    IResolver,
    Registration,
    PropertyInjectionMeta,
    IInitializable,
    IStartable,
    ITickable,
    IFixedTickable,
    ILateTickable,
    IDisposable
} from './Types';

export {
    Lifetime,
    InjectionToken,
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
    isDisposable
} from './Types';

export {
    Injectable,
    NeedInject,
    InjectProperty,
    getDependencies,
    needsInjection,
    getInjectProperties
} from './Decorators';

export { Logger, LogLevel } from './Logger';
export { Container } from './Container';
export { ContainerBuilder, createContainer } from './ContainerBuilder';

export { LifetimeScope, TickManager } from './cocos';
