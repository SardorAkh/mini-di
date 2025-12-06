# MiniDI

Lightweight Dependency Injection container for Cocos Creator 3.x.  
Optimized for Playable Ads. No reflect-metadata required.

## Installation

### Git Submodule (recommended)

```bash
cd your-cocos-project/assets/scripts
git submodule add https://github.com/SardorAkh/mini-di.git
```

### Clone or Download

```bash
cd your-cocos-project/assets/scripts
git clone https://github.com/SardorAkh/mini-di.git
```

## Structure

```
mini-di/
├── index.ts           # Main exports
├── Types.ts           # Types & interfaces
├── Logger.ts          # Logging utility
├── Decorators.ts      # @Injectable, @NeedInject, @InjectProperty
├── Container.ts       # DI container
├── ContainerBuilder.ts
├── cocos/
│   ├── index.ts
│   ├── CocosExtensions.ts
│   ├── LifetimeScope.ts
│   └── TickManager.ts
└── tests/             # Unit tests
```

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

    play(sound: string): void { }
}

@Injectable([AudioService])
export class GameService {
    constructor(private audio: AudioService) {}
}
```

### 2. Create LifetimeScope

```typescript
import { _decorator } from 'cc';
import { LifetimeScope, ContainerBuilder } from './mini-di';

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

@NeedInject()
@ccclass('PlayerController')
export class PlayerController extends Component {
    @InjectProperty(GameService)
    private gameService!: GameService;

    start(): void {
        // Dependencies already injected
        this.gameService.startGame();
    }
}
```

## ⚠️ Important: Registration vs Injection

**DO NOT register Cocos Components in the container!**

| Type | Register? | How |
|------|-----------|-----|
| `class MyService` | ✅ Yes | `builder.registerSingleton(MyService)` |
| `class MyCtrl extends Component` | ❌ No | `@NeedInject()` + `@InjectProperty()` |
| Existing instance | ✅ Yes | `builder.registerInstance(Token, instance)` |

```typescript
// ✅ Correct
protected configure(builder: ContainerBuilder): void {
    builder.registerSingleton(GameFlowService);
    builder.registerInstance(GameProvider, this.gameProvider);
}

// ❌ Wrong - don't register Components!
protected configure(builder: ContainerBuilder): void {
    builder.registerSingleton(GameFlowController); // NO!
}
```

## Lifecycle Interfaces

Use Symbol markers (required for detection):

| Interface | Marker | Method |
|-----------|--------|--------|
| IInitializable | INITIALIZABLE | onInitialize() |
| IStartable | STARTABLE | onContainerStart() |
| ITickable | TICKABLE | onTick(dt) |
| IFixedTickable | FIXED_TICKABLE | onFixedTick(dt) |
| ILateTickable | LATE_TICKABLE | onLateTick(dt) |
| IDisposable | DISPOSABLE | onDispose() |

```typescript
@Injectable([])
class TimerService implements ITickable, IDisposable {
    [TICKABLE] = true as const;     // Required!
    [DISPOSABLE] = true as const;   // Required!

    onTick(dt: number): void { }
    onDispose(): void { }
}
```

## Logging

```typescript
import { Logger } from './mini-di';

// Disable for production
Logger.enabled = false;

// Or use LifetimeScope.enableLogging checkbox in Inspector
```

### Call Tracking

Detects duplicate/recursive calls:

```
[MiniDI] LifetimeScope.onLoad [call #1]
[MiniDI] AudioService.onInitialize [call #1]
[MiniDI] ⚠️ LifetimeScope.onLoad called 2 times!
```

## LifetimeScope Inspector Options

| Property | Default | Description |
|----------|---------|-------------|
| enableLogging | true | Debug logs + call tracking |
| autoInjectScene | true | Auto inject @NeedInject |
| autoInitialize | true | Call onInitialize() |
| autoStart | true | Call onContainerStart() |
| enableTickManager | false | Enable ITickable support |

## Running Tests

```bash
cd mini-di
npx ts-node tests/run.ts
```

## License

MIT
