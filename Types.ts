/**
 * MiniDI Types
 */

export type Constructor<T = any> = new (...args: any[]) => T;

export type Token<T = any> = Constructor<T> | InjectionToken<T>;

export type Factory<T = any> = (resolver: any) => T;

export enum Lifetime {
    Transient = 0,
    Singleton = 1,
}

export interface IResolver {
    resolve<T>(token: Token<T>): T;
    tryResolve<T>(token: Token<T>): T | null;
    isRegistered<T>(token: Token<T>): boolean;
}

export interface Registration<T = any> {
    lifetime: Lifetime;
    factory: Factory<T>;
    instance?: T;
}

export interface PropertyInjectionMeta {
    propertyKey: string;
    token: Token;
}

export const META_DEPENDENCIES = '__mini_di_deps__';
export const META_NEED_INJECT = '__mini_di_inject__';
export const META_INJECT_PROPERTIES = '__mini_di_props__';

export const INITIALIZABLE = Symbol.for('MiniDI:Initializable');
export const STARTABLE = Symbol.for('MiniDI:Startable');
export const TICKABLE = Symbol.for('MiniDI:Tickable');
export const FIXED_TICKABLE = Symbol.for('MiniDI:FixedTickable');
export const LATE_TICKABLE = Symbol.for('MiniDI:LateTickable');
export const DISPOSABLE = Symbol.for('MiniDI:Disposable');

export interface IInitializable {
    [INITIALIZABLE]: true;
    onInitialize(): void | Promise<void>;
}

export interface IStartable {
    [STARTABLE]: true;
    onContainerStart(): void;
}

export interface ITickable {
    [TICKABLE]: true;
    onTick(deltaTime: number): void;
}

export interface IFixedTickable {
    [FIXED_TICKABLE]: true;
    onFixedTick(fixedDeltaTime: number): void;
}

export interface ILateTickable {
    [LATE_TICKABLE]: true;
    onLateTick(deltaTime: number): void;
}

export interface IDisposable {
    [DISPOSABLE]: true;
    onDispose(): void;
}

export function isInitializable(obj: unknown): obj is IInitializable {
    return obj !== null && typeof obj === 'object' && (obj as any)[INITIALIZABLE] === true;
}

export function isStartable(obj: unknown): obj is IStartable {
    return obj !== null && typeof obj === 'object' && (obj as any)[STARTABLE] === true;
}

export function isTickable(obj: unknown): obj is ITickable {
    return obj !== null && typeof obj === 'object' && (obj as any)[TICKABLE] === true;
}

export function isFixedTickable(obj: unknown): obj is IFixedTickable {
    return obj !== null && typeof obj === 'object' && (obj as any)[FIXED_TICKABLE] === true;
}

export function isLateTickable(obj: unknown): obj is ILateTickable {
    return obj !== null && typeof obj === 'object' && (obj as any)[LATE_TICKABLE] === true;
}

export function isDisposable(obj: unknown): obj is IDisposable {
    return obj !== null && typeof obj === 'object' && (obj as any)[DISPOSABLE] === true;
}

export class InjectionToken<T> {
    private readonly _brand: T | undefined;

    constructor(public readonly description: string) {}

    toString(): string {
        return `InjectionToken(${this.description})`;
    }
}
