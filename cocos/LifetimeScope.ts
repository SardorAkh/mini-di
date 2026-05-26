/**
 * MiniDI LifetimeScope
 */

import { _decorator, Component, director } from 'cc';
import { Container } from '../Container';
import { ContainerBuilder } from '../ContainerBuilder';
import { Logger } from '../Logger';
import { TickManager } from './TickManager';
import { isTickable, isFixedTickable, isLateTickable } from '../Types';

import './CocosExtensions';

const { ccclass, property } = _decorator;

@ccclass('LifetimeScope')
export class LifetimeScope extends Component {
    @property({ tooltip: 'Enable debug logging' })
    enableLogging: boolean = false;

    @property({ tooltip: 'Auto inject @NeedInject components in scene' })
    autoInjectScene: boolean = true;

    @property({ tooltip: 'Auto call IInitializable.onInitialize()' })
    autoInitialize: boolean = true;

    @property({ tooltip: 'Auto call IStartable.onContainerStart()' })
    autoStart: boolean = true;

    @property({ tooltip: 'Enable tick interfaces support' })
    enableTickManager: boolean = false;

    private _container: Container | null = null;
    private _tickManager: TickManager | null = null;
    private _started: boolean = false;

    private static _sceneScope: LifetimeScope | null = null;

    get container(): Container {
        if (!this._container) {
            throw new Error('[MiniDI] Container not built yet');
        }
        return this._container;
    }

    static getSceneScope(): LifetimeScope | null {
        return this._sceneScope;
    }

    static findInScene(): LifetimeScope | null {
        if (this._sceneScope) {
            return this._sceneScope;
        }

        const scene = director.getScene();
        if (!scene) return null;

        return scene.getComponentInChildren(LifetimeScope);
    }

    resolve<T>(token: new (...args: any[]) => T): T {
        return this.container.resolve(token);
    }

    onLoad(): void {
        Logger.enabled = this.enableLogging;
        Logger.resetCallCounts();
        Logger.trackCall('LifetimeScope.onLoad');

        LifetimeScope._sceneScope = this;

        this.buildContainer();

        if (this.autoInjectScene) {
            this.injectSceneComponents();
        }

        if (this.enableTickManager) {
            this.setupTickManager();
        }

        if (this.autoInitialize) {
            this._container!.initializeAll();
        }
    }

    start(): void {
        Logger.trackCall('LifetimeScope.start');

        if (!this._started && this.autoStart) {
            this._container!.startAll();
            this._started = true;
        }
    }

    onDestroy(): void {
        Logger.trackCall('LifetimeScope.onDestroy');

        if (this._container) {
            this._container.disposeAll();
        }

        if (this._tickManager) {
            this._tickManager.clearAll();
        }

        if (LifetimeScope._sceneScope === this) {
            LifetimeScope._sceneScope = null;
        }

        Logger.printCallStats();

        this._container = null;
    }

    protected configure(builder: ContainerBuilder): void {
        // Override in subclass
    }

    private buildContainer(): void {
        Logger.log('Building container...');

        const builder = new ContainerBuilder();

        builder.registerInstance(LifetimeScope, this);

        this.configure(builder);

        this._container = builder.build();
        this._container.registerInstance(Container, this._container);
        this._container.resolveAll();

        Logger.log('Container built');
    }

    private injectSceneComponents(): void {
        const scene = director.getScene();
        if (!scene) return;

        Logger.log('Injecting scene components...');
        this._container!.injectNode(scene);
    }

    private setupTickManager(): void {
        Logger.log('Setting up TickManager...');

        this._tickManager = this.getComponent(TickManager) ?? this.addComponent(TickManager);

        const singletons = this._container!.getAllSingletons();
        let tickCount = 0;
        let fixedCount = 0;
        let lateCount = 0;

        for (const instance of singletons) {
            if (isTickable(instance)) {
                this._tickManager.registerTickable(instance);
                tickCount++;
            }
            if (isFixedTickable(instance)) {
                this._tickManager.registerFixedTickable(instance);
                fixedCount++;
            }
            if (isLateTickable(instance)) {
                this._tickManager.registerLateTickable(instance);
                lateCount++;
            }
        }

        Logger.log(`TickManager: ${tickCount} tick, ${fixedCount} fixed, ${lateCount} late`);
    }
}
