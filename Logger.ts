/**
 * MiniDI Logger
 */

export class Logger {
    private static _enabled = true;
    private static readonly PREFIX = '[MiniDI]';
    private static readonly callCounts = new Map<string, number>();

    static get enabled(): boolean {
        return this._enabled;
    }

    static set enabled(value: boolean) {
        this._enabled = value;
    }

    static log(message: string, ...args: any[]): void {
        if (this._enabled) {
            console.log(`${this.PREFIX} ${message}`, ...args);
        }
    }

    static warn(message: string, ...args: any[]): void {
        if (this._enabled) {
            console.warn(`${this.PREFIX} ${message}`, ...args);
        }
    }

    static error(message: string, ...args: any[]): void {
        console.error(`${this.PREFIX} ${message}`, ...args);
    }

    static trackCall(hookName: string): number {
        const count = (this.callCounts.get(hookName) ?? 0) + 1;
        this.callCounts.set(hookName, count);

        if (this._enabled) {
            console.log(`${this.PREFIX} ${hookName} [call #${count}]`);
        }

        if (count > 1) {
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
        if (!this._enabled) return;

        console.log(`${this.PREFIX} === Call Statistics ===`);
        for (const [hook, count] of this.callCounts) {
            const status = count > 1 ? ' ⚠️' : ' ✓';
            console.log(`${this.PREFIX}   ${hook}: ${count}${status}`);
        }
    }
}
