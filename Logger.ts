export enum LogLevel {
    None = 0,
    Error = 1,
    Warn = 2,
    Info = 3,
}

export class Logger {
    private static _level: LogLevel = LogLevel.Error;
    private static readonly PREFIX = '[MiniDI]';
    private static readonly callCounts = new Map<string, number>();

    static get level(): LogLevel {
        return this._level;
    }

    static set level(value: LogLevel) {
        this._level = value;
    }

    static get enabled(): boolean {
        return this._level >= LogLevel.Info;
    }

    static set enabled(value: boolean) {
        this._level = value ? LogLevel.Info : LogLevel.None;
    }

    static log(message: string, ...args: any[]): void {
        if (this._level >= LogLevel.Info) {
            console.log(`${this.PREFIX} ${message}`, ...args);
        }
    }

    static warn(message: string, ...args: any[]): void {
        if (this._level >= LogLevel.Warn) {
            console.warn(`${this.PREFIX} ${message}`, ...args);
        }
    }

    static error(message: string, ...args: any[]): void {
        if (this._level >= LogLevel.Error) {
            console.error(`${this.PREFIX} ${message}`, ...args);
        }
    }

    static trackCall(hookName: string): number {
        const count = (this.callCounts.get(hookName) ?? 0) + 1;
        this.callCounts.set(hookName, count);

        if (this._level >= LogLevel.Info) {
            console.log(`${this.PREFIX} ${hookName} [call #${count}]`);
        }

        if (count > 1 && this._level >= LogLevel.Warn) {
            console.warn(`${this.PREFIX} ⚠️ ${hookName} called ${count} times!`);
        }

        return count;
    }

    static getCallCount(hookName: string): number {
        return this.callCounts.get(hookName) ?? 0;
    }

    static resetCallCounts(): void {
        this.callCounts.clear();
    }

    static printCallStats(): void {
        if (this._level < LogLevel.Info) return;

        console.log(`${this.PREFIX} === Call Statistics ===`);
        for (const [hook, count] of this.callCounts) {
            const status = count > 1 ? ' ⚠️' : ' ✓';
            console.log(`${this.PREFIX}   ${hook}: ${count}${status}`);
        }
    }
}
