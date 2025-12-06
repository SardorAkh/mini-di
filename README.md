# MiniDI

Lightweight Dependency Injection container for Cocos Creator 3.x.  
Optimized for Playable Ads. No reflect-metadata required.

## Installation

### Option 1: Git Submodule (recommended)

```bash
cd your-cocos-project/assets/scripts
git submodule add https://github.com/YOUR_USERNAME/mini-di.git
```

Update:
```bash
git submodule update --remote mini-di
```

### Option 2: Clone

```bash
cd your-cocos-project/assets/scripts
git clone https://github.com/YOUR_USERNAME/mini-di.git
```

### Option 3: Download

Download and extract to `assets/scripts/mini-di/`

## Quick Start

### 1. Create Service

```typescript
import { Injectable, INITIALIZABLE, IInitializable } from './mini-di';

@Injectable([])
export class AudioService implements IInitializable {
    [INITIALIZABLE] = true as const;

    onInitialize(): void {
        console.log('AudioService ready');
    }

    play(sound: string): void {
        // ...
    }
}

@Injectable([AudioService])
export class GameService {
    constructor(private audio: AudioService) {}

    startGame(): void {
        this.audio.play('start');
    }
}
```

### 2. Create LifetimeScope

```typescript
import { _decorator } from 'cc';
import { LifetimeScope, ContainerBuilder } from './mini-di';
import { AudioService, GameService } from './services';

const { ccclass } = _decorator;

@ccclass('GameLifetimeScope')
export class GameLifetimeScope extends LifetimeScope {
    protected configure(builder: ContainerBuilder): void {
        builder.registerSingleton(AudioService);
        builder.registerSingleton(GameService);
    }
}
```

### 3. Inject into Components

```typescript
import { _decorator, Component } from 'cc';
import { NeedInject, InjectProperty } from './mini-di';
import { GameService } from './services';

@NeedInject()
@ccclass('PlayerController')
export class PlayerController extends Component {
    @InjectProperty(GameService)
    private gameService!: GameService;

    start(): void {
        this.gameService.startGame();
    }
}
```

## Lifecycle Interfaces

Use Symbol markers to avoid conflicts with Cocos Component methods:

| Interface | Marker | Method |
|-----------|--------|--------|
| IInitializable | INITIALIZABLE | onInitialize() |
| IStartable | STARTABLE | onContainerStart() |
| ITickable | TICKABLE | onTick(dt) |
| IFixedTickable | FIXED_TICKABLE | onFixedTick(dt) |
| ILateTickable | LATE_TICKABLE | onLateTick(dt) |
| IDisposable | DISPOSABLE | onDispose() |

```typescript
import { 
    Injectable, 
    ITickable, TICKABLE,
    IDisposable, DISPOSABLE 
} from './mini-di';

@Injectable([])
export class TimerService implements ITickable, IDisposable {
    [TICKABLE] = true as const;
    [DISPOSABLE] = true as const;

    private elapsed = 0;

    onTick(dt: number): void {
        this.elapsed += dt;
    }

    onDispose(): void {
        this.elapsed = 0;
    }
}
```

## Logging

### Inspector Toggle

LifetimeScope has `enableLogging` checkbox (default: true).

### Programmatic Control

```typescript
import { Logger } from './mini-di';

Logger.enabled = false;  // Disable for production
```

### Call Tracking

Detects duplicate/recursive calls:

```
[MiniDI] LifetimeScope.onLoad [call #1]
[MiniDI] AudioService.onInitialize [call #1]
[MiniDI] ⚠️ LifetimeScope.onLoad called 2 times!  // Warning if called twice
```

### Call Statistics

Printed on `onDestroy()`:

```
[MiniDI] === Call Statistics ===
[MiniDI]   LifetimeScope.onLoad: 1 ✓
[MiniDI]   LifetimeScope.start: 1 ✓
[MiniDI]   AudioService.onInitialize: 1 ✓
```

## API Reference

### Container

```typescript
container.register(Token, { lifetime, useClass, useFactory, useValue })
container.registerSingleton(Token, ImplClass?)
container.registerTransient(Token, ImplClass?)
container.registerInstance(Token, instance)
container.registerFactory(Token, factory, lifetime?)

container.resolve(Token)        // Throws if not found
container.tryResolve(Token)     // Returns null if not found
container.isRegistered(Token)

// Cocos Extensions
container.injectComponent(component)
container.injectNode(node)
container.instantiate(prefab, parent?)
container.instantiateAndGet(prefab, ComponentType, parent?)

// Lifecycle
container.initializeAll()
container.startAll()
container.disposeAll()
```

### LifetimeScope (Inspector)

| Property | Default | Description |
|----------|---------|-------------|
| enableLogging | true | Debug logs + call tracking |
| autoInjectScene | true | Auto inject @NeedInject |
| autoInitialize | true | Call onInitialize() |
| autoStart | true | Call onContainerStart() |
| enableTickManager | false | Enable ITickable support |

### Decorators

```typescript
@Injectable([Dep1, Dep2])   // Constructor injection
@NeedInject()               // Mark component for injection
@InjectProperty(Token)      // Property injection
```

## File Structure

```
mini-di/
├── index.ts           # Main exports
├── Types.ts           # Types & interfaces
├── Logger.ts          # Logging utility
├── Decorators.ts      # @Injectable, @NeedInject, @InjectProperty
├── Container.ts       # DI container
├── ContainerBuilder.ts
└── cocos/
    ├── index.ts
    ├── CocosExtensions.ts  # Container extensions for Cocos
    ├── LifetimeScope.ts    # Scene-level DI component
    └── TickManager.ts      # Update loop management
```

## License

MIT
