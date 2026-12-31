const { describe, it } = require('node:test');
const { deepEqual: deq, ifError, throws } = require('node:assert');
const { ContextParamLibrary, Context, Interpreter, createInstance } = require('../lib/index');

describe('Affinity', () => {
  let executed;
  const record = (name) => () => executed.push(name);
  const library = (name) => new ContextParamLibrary().define(`Library ${name}`, record(name)).define('Common', record(`${name} common`));
  const libraries = [library('A'), library('B')];

  function run(iterator, options) {
    executed = [];
    iterator(createInstance(libraries, {}, options));
    return executed;
  }

  for (const options of [undefined, {}, { affinity: 'scenario' }]) {
    describe(`with options ${JSON.stringify(options)}`, () => {
      it('should prefer the library used by the previous step', () => {
        deq(
          run((yadda) => yadda.run(['Library A', 'Common', 'Library B', 'Common']), options),
          ['A', 'A common', 'B', 'B common'],
        );
      });

      it('should prefer the library used by the previous run with the same context', () => {
        const ctx = {};
        deq(
          run((yadda) => ['Library B', 'Common', 'Library A', 'Common'].forEach((step) => void yadda.run(step, ctx)), options),
          ['B', 'B common', 'A', 'A common'],
        );
      });

      it('should support instances of Context', () => {
        const ctx = new Context();
        deq(
          run((yadda) => ['Library B', 'Common'].forEach((step) => void yadda.run(step, ctx)), options),
          ['B', 'B common'],
        );
      });

      it('should not be influenced by another scenario', () => {
        run((yadda) => {
          yadda.run('Library A', {});
          throws(() => yadda.run('Common', {}), /Common <-- Ambiguous Step/);
          throws(() => yadda.run('Common'), /Common <-- Ambiguous Step/);
        }, options);
      });

      it('should keep interleaved scenarios separate', () => {
        const [ctx_1, ctx_2] = [{}, {}];
        deq(
          run((yadda) => {
            yadda.run('Library A', ctx_1);
            yadda.run('Library B', ctx_2);
            yadda.run('Common', ctx_1);
            yadda.run('Common', ctx_2);
          }, options),
          ['A', 'B', 'A common', 'B common'],
        );
      });

      it('should keep instances separate', () => {
        const ctx = {};
        run((yadda) => {
          yadda.run('Library A', ctx);
          throws(() => createInstance(libraries, {}, options).run('Common', ctx), /Ambiguous Step/);
        }, options);
      });

      it('should not be influenced by validation', () => {
        const ctx = {};
        deq(
          run((yadda) => {
            yadda.run('Library A', ctx);
            throws(() => yadda.run(['Library B', 'Undefined'], ctx), /Undefined Step/);
            yadda.run(['Common', 'Library B'], ctx);
          }, options),
          ['A', 'A common', 'B'],
        );
      });
    });
  }

  describe('with nested runs', () => {
    const nesting = new ContextParamLibrary()
      .define('Nest B', (ctx, next) => ctx.yadda.run('Library B', ctx, next))
      .define('Nest promise', async (ctx) => new Promise((resolve) => ctx.yadda.run('Library B', ctx, resolve)))
      .define('Nest synchronously', (ctx) => ctx.yadda.run('Library B', ctx))
      .define('Common', record('nesting common'));

    for (const step of ['Nest B', 'Nest promise', 'Nest synchronously']) {
      it(`should prefer the library used by the outer step after ${step}`, (_t, done) => {
        executed = [];
        const yadda = createInstance([nesting, library('B')]);
        yadda.run([step, 'Common'], { yadda }, (err) => {
          ifError(err);
          deq(executed, ['B', 'nesting common']);
          done();
        });
      });
    }

    it('should prefer the library used by the outer step when run without a callback', () => {
      executed = [];
      const yadda = createInstance([nesting, library('B')]);
      yadda.run(['Nest synchronously', 'Common'], { yadda });
      deq(executed, ['B', 'nesting common']);
    });
  });

  it('should validate using the affinity of a Context', () => {
    const context = new Context();
    const interpreter = new Interpreter(libraries);
    interpreter.interpret(['Library A'], context);
    interpreter.validate(['Common'], context);
  });

  it('should tolerate contexts which are not objects', () => {
    deq(
      run((yadda) => ['', 'foo', 0, 1, true, false, null].forEach((context) => void yadda.run('Library A', context))),
      Array(7).fill('A'),
    );
  });

  it('should not modify the context when validation fails', () => {
    const ctx = {};
    throws(() => createInstance(libraries, { a: 1 }).run('Undefined', ctx), /Undefined Step/);
    deq(ctx, {});
  });

  it('should ignore the previous step when there is no affinity', () => {
    run(
      (yadda) => {
        const ctx = {};
        throws(() => yadda.run(['Library A', 'Common'], ctx), /Common <-- Ambiguous Step/);
        yadda.run('Library A', ctx);
        throws(() => yadda.run('Common', ctx), /Common <-- Ambiguous Step/);
        throws(() => yadda.interpreter.interpret(['Library A', 'Common'], ctx), /Ambiguous Step/);
      },
      { affinity: 'none' },
    );
  });

  it('should report an unknown affinity', () => {
    throws(() => createInstance(libraries, {}, { affinity: 'feature' }), /Unknown affinity \[feature\]\. Use one of \[scenario, none\]/);
    throws(() => createInstance(libraries, {}, { affinity: 'toString' }), /Unknown affinity \[toString\]/);
  });
});
