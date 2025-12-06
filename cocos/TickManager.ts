/**
 * MiniDI TickManager
 */

import { _decorator, Component } from 'cc';
import { ITickable, IFixedTickable, ILateTickable } from '../Types';

const { ccclass } = _decorator;

@ccclass('TickManager')
export class TickManager extends Component {
    private tickables: ITickable[] = [];
    private fixedTickables: IFixedTickable[] = [];
    private lateTickables: ILateTickable[] = [];

    private fixedTimeStep = 1 / 60;
    private fixedTimeAccumulator = 0;

    registerTickable(tickable: ITickable): void {
        if (this.tickables.indexOf(tickable) === -1) {
            this.tickables.push(tickable);
        }
    }

    registerFixedTickable(tickable: IFixedTickable): void {
        if (this.fixedTickables.indexOf(tickable) === -1) {
            this.fixedTickables.push(tickable);
        }
    }

    registerLateTickable(tickable: ILateTickable): void {
        if (this.lateTickables.indexOf(tickable) === -1) {
            this.lateTickables.push(tickable);
        }
    }

    unregisterTickable(tickable: ITickable): void {
        const index = this.tickables.indexOf(tickable);
        if (index !== -1) this.tickables.splice(index, 1);
    }

    unregisterFixedTickable(tickable: IFixedTickable): void {
        const index = this.fixedTickables.indexOf(tickable);
        if (index !== -1) this.fixedTickables.splice(index, 1);
    }

    unregisterLateTickable(tickable: ILateTickable): void {
        const index = this.lateTickables.indexOf(tickable);
        if (index !== -1) this.lateTickables.splice(index, 1);
    }

    update(deltaTime: number): void {
        for (let i = 0; i < this.tickables.length; i++) {
            this.tickables[i].onTick(deltaTime);
        }

        if (this.fixedTickables.length > 0) {
            this.fixedTimeAccumulator += deltaTime;

            while (this.fixedTimeAccumulator >= this.fixedTimeStep) {
                for (let i = 0; i < this.fixedTickables.length; i++) {
                    this.fixedTickables[i].onFixedTick(this.fixedTimeStep);
                }
                this.fixedTimeAccumulator -= this.fixedTimeStep;
            }
        }
    }

    lateUpdate(deltaTime: number): void {
        for (let i = 0; i < this.lateTickables.length; i++) {
            this.lateTickables[i].onLateTick(deltaTime);
        }
    }

    clearAll(): void {
        this.tickables = [];
        this.fixedTickables = [];
        this.lateTickables = [];
        this.fixedTimeAccumulator = 0;
    }

    setFixedTimeStep(timeStep: number): void {
        this.fixedTimeStep = timeStep;
    }
}
