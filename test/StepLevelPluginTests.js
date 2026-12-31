const { describe, it } = require('node:test');
const { equal: eq, deepEqual: deq, ok } = require('node:assert');
const { ContextParamLibrary, createInstance, plugins } = require('../lib/index');

const scenario = {
  title: 'Bottles',
  annotations: {},
  steps: ['Given A', 'When B'],
  source: { file: 'bottles.feature', line: 1, steps: [2, 3] },
};

describe('StepLevelPlugin', () => {
  suite('nodetest', (options) => plugins.nodetest.StepLevelPlugin.init({ runner: options }));
  suite('mocha', (options) => {
    plugins.mocha.StepLevelPlugin.init({ container: options });
    return options;
  });

  function suite(name, init) {
    describe(name, () => {
      it('should run the steps of an array', () => {
        const names = [];
        const tests = collect(init, (steps) => steps(scenario.steps, (step) => names.push([step.name, step.source])));
        run_all(tests);
        deq(names, [
          ['Given A', undefined],
          ['When B', undefined],
        ]);
      });

      it('should run the steps of a scenario with their source', () => {
        const names = [];
        const tests = collect(init, (steps) => steps(scenario, (step) => names.push([step.name, step.source])));
        run_all(tests);
        deq(
          tests.map((test) => test.title),
          ['Given A', 'When B'],
        );
        deq(names, [
          ['Given A', { file: 'bottles.feature', line: 2 }],
          ['When B', { file: 'bottles.feature', line: 3 }],
        ]);
      });

      it('should omit the source when it does not correspond to the steps', () => {
        const sources = [];
        const changed = { ...scenario, steps: scenario.steps.concat('Then C') };
        const tests = collect(init, (steps) => steps(changed, (step) => sources.push(step.source)));
        run_all(tests);
        deq(sources, [undefined, undefined, undefined]);
      });

      it('should add the source to errors thrown by synchronous steps', () => {
        const error = new Error('Oh\n    at Noes!');
        const [test] = collect(init, (steps) =>
          steps(scenario, (_step) => {
            throw error;
          }),
        );
        eq(test.run(), error);
        eq(error.message, 'Oh\n    at Noes!');
        ok(error.stack.startsWith('Error: Oh\n    at Noes!\n    at bottles.feature:2\n    at '), error.stack);
      });

      it('should add the source to errors thrown by asynchronous steps', () => {
        const [test] = collect(init, (steps) =>
          steps(scenario, (_step, _done) => {
            throw new Error('Oh Noes!');
          }),
        );
        ok(test.run().stack.includes('Oh Noes!\n    at bottles.feature:2\n'));
      });

      it('should add the source to errors yielded by asynchronous steps', () => {
        const [test] = collect(init, (steps) => steps(scenario, (_step, done) => done(new Error('Oh Noes!'))));
        ok(test.run().stack.includes('Oh Noes!\n    at bottles.feature:2\n'));
      });

      it('should not alter errors when there is no source', () => {
        const error = new Error('Oh Noes!');
        const { stack } = error;
        const [test] = collect(init, (steps) => steps(scenario.steps, (_step, done) => done(error)));
        eq(test.run(), error);
        eq(error.stack, stack);
      });

      it('should let steps skip the rest of the scenario', () => {
        const executed = [];
        const library = new ContextParamLibrary().define('Given A', (ctx) => ctx.step.skip()).define('When B', () => executed.push('When B'));
        const yadda = createInstance(library);
        const ctx = {};
        const tests = collect(init, (steps) => steps(scenario, (step, done) => yadda.run(step, ctx, done)));
        run_all(tests);
        deq(
          tests.map((test) => test.skipped),
          [true, true],
        );
        deq(executed, []);
      });

      it('should tolerate failures which are not errors', () => {
        const [test] = collect(init, (steps) => steps(scenario, (_step, done) => done('Oh Noes!')));
        eq(test.run(), 'Oh Noes!');
      });
    });
  }

  function collect(init, iterator) {
    const tests = [];
    const container = {
      describe: () => {},
      it: (title, ...args) => {
        const test = { title, run: () => run(args.pop(), () => (test.skipped = true)) };
        tests.push(test);
      },
    };
    iterator(init(container).steps);
    return tests;
  }

  function run_all(tests) {
    for (const test of tests) test.run();
  }

  function run(fn, on_skip) {
    let failure;
    const done = (err) => {
      failure = err;
    };
    const abort = () => {
      on_skip();
      throw new Error('Skipped');
    };
    const args = fn.length === 1 ? [done] : [{ skip: on_skip }, done];
    try {
      fn.apply({ skip: abort }, args);
    } catch (err) {
      failure = err;
    }
    return failure;
  }
});
