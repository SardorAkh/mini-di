/**
 * MiniDI Test Runner
 */

interface TestResult {
    name: string;
    passed: boolean;
    error?: string;
    time: number;
}

interface SuiteResult {
    name: string;
    tests: TestResult[];
    passed: number;
    failed: number;
    time: number;
}

class TestRunner {
    private suites: Map<string, (() => TestResult)[]> = new Map();
    private currentSuite: string = '';
    private results: SuiteResult[] = [];

    describe(name: string, fn: () => void): void {
        this.currentSuite = name;
        this.suites.set(name, []);
        fn();
    }

    it(name: string, fn: () => void): void {
        const tests = this.suites.get(this.currentSuite);
        if (tests) {
            tests.push(() => this.runTest(name, fn));
        }
    }

    private runTest(name: string, fn: () => void): TestResult {
        const start = performance.now();
        try {
            fn();
            return { name, passed: true, time: performance.now() - start };
        } catch (e) {
            return {
                name,
                passed: false,
                error: e instanceof Error ? e.message : String(e),
                time: performance.now() - start
            };
        }
    }

    run(): void {
        console.log('\n🧪 MiniDI Test Suite\n' + '='.repeat(50) + '\n');

        for (const [suiteName, tests] of this.suites) {
            const start = performance.now();
            const results: TestResult[] = [];

            console.log(`📦 ${suiteName}`);

            for (const test of tests) {
                const result = test();
                results.push(result);

                const icon = result.passed ? '✅' : '❌';
                const time = result.time.toFixed(2);
                console.log(`   ${icon} ${result.name} (${time}ms)`);

                if (!result.passed && result.error) {
                    console.log(`      └─ ${result.error}`);
                }
            }

            const passed = results.filter(r => r.passed).length;
            const failed = results.filter(r => !r.passed).length;

            this.results.push({
                name: suiteName,
                tests: results,
                passed,
                failed,
                time: performance.now() - start
            });

            console.log('');
        }

        this.printSummary();
    }

    private printSummary(): void {
        console.log('='.repeat(50));
        console.log('📊 Summary\n');

        let totalPassed = 0;
        let totalFailed = 0;
        let totalTime = 0;

        for (const suite of this.results) {
            totalPassed += suite.passed;
            totalFailed += suite.failed;
            totalTime += suite.time;

            const status = suite.failed === 0 ? '✅' : '❌';
            console.log(`${status} ${suite.name}: ${suite.passed}/${suite.tests.length} passed`);
        }

        console.log('\n' + '-'.repeat(50));
        console.log(`Total: ${totalPassed} passed, ${totalFailed} failed`);
        console.log(`Time: ${totalTime.toFixed(2)}ms`);

        if (totalFailed > 0) {
            console.log('\n❌ Some tests failed!');
        } else {
            console.log('\n✅ All tests passed!');
        }
    }
}

function expect<T>(actual: T) {
    return {
        toBe(expected: T): void {
            if (actual !== expected) {
                throw new Error(`Expected ${expected}, got ${actual}`);
            }
        },
        toEqual(expected: T): void {
            if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
            }
        },
        toBeTruthy(): void {
            if (!actual) {
                throw new Error(`Expected truthy, got ${actual}`);
            }
        },
        toBeFalsy(): void {
            if (actual) {
                throw new Error(`Expected falsy, got ${actual}`);
            }
        },
        toBeNull(): void {
            if (actual !== null) {
                throw new Error(`Expected null, got ${actual}`);
            }
        },
        toBeInstanceOf(cls: any): void {
            if (!(actual instanceof cls)) {
                throw new Error(`Expected instance of ${cls.name}`);
            }
        },
        toThrow(message?: string): void {
            if (typeof actual !== 'function') {
                throw new Error('Expected a function');
            }
            let threw = false;
            let errorMessage = '';
            try {
                (actual as Function)();
            } catch (e) {
                threw = true;
                errorMessage = e instanceof Error ? e.message : String(e);
            }
            if (!threw) {
                throw new Error('Expected function to throw');
            }
            if (message && !errorMessage.includes(message)) {
                throw new Error(`Expected error containing "${message}", got "${errorMessage}"`);
            }
        },
        toHaveLength(length: number): void {
            if ((actual as any).length !== length) {
                throw new Error(`Expected length ${length}, got ${(actual as any).length}`);
            }
        },
        toBeGreaterThan(expected: number): void {
            if ((actual as number) <= expected) {
                throw new Error(`Expected ${actual} to be greater than ${expected}`);
            }
        }
    };
}

export { TestRunner, expect };
