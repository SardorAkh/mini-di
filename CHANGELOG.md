# Changelog

All notable changes to mini-di will be documented in this file.

## [1.1.0] - 2026-03-11

### Fixed
- **InjectProperty inheritance bug** — child class `@InjectProperty` was mutating parent class metadata array, causing parent to receive child's injections. Now uses `hasOwnProperty` check with array copy.
- **getAllSingletons force-resolve** — previously force-resolved ALL registered singletons including unused ones. `disposeAll()` would create services only to immediately destroy them. Now only returns already-instantiated singletons.
- **InjectionToken registration guard** — `register(token)` with `InjectionToken` but without `useClass`/`useFactory`/`useValue` now throws a clear error instead of crashing at resolve time.
- **IInitializable async mismatch** — `onInitialize()` signature allowed `Promise<void>` but `initializeAll()` never awaited it. Removed `Promise<void>` from interface to match sync behavior.

### Added
- `Container.resolveAll()` — eagerly instantiates all registered singletons. Called by `LifetimeScope.onLoad` before lifecycle hooks.

### Changed
- `LifetimeScope.onLoad` now calls `resolveAll()` before `initializeAll()` to ensure all singletons exist before lifecycle begins.

## [1.0.0] - Initial

- Core DI container with `@Injectable`, `@NeedInject`, `@InjectProperty`
- `LifetimeScope` Cocos Component integration
- `TickManager` for `ITickable`/`IFixedTickable`/`ILateTickable`
- Lifecycle interfaces with Symbol markers
- `ContainerBuilder` fluent API
- Cocos Extensions (`injectNode`, `instantiateAndGet`)
- Logger with call tracking
