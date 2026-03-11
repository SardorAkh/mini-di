/**
 * MiniDI Test Suite
 * Run: npx ts-node tests/run.ts
 */

import { runner as containerRunner } from './Container.test';
import { runner as decoratorsRunner } from './Decorators.test';
import { runner as loggerRunner } from './Logger.test';
import { runner as typeGuardsRunner } from './TypeGuards.test';
import { runner as builderRunner } from './ContainerBuilder.test';


// Run all test suites
// containerRunner.run();
// decoratorsRunner.run();
// loggerRunner.run();
// typeGuardsRunner.run();
// builderRunner.run();
