const { describe, it } = require('node:test');
const { equal: eq, deepEqual: deq, ifError, throws } = require('node:assert');
const { ContextBoundLibrary, ContextParamLibrary, Context, EventBus, createInstance, localisation } = require('../lib/index');
const { English } = localisation;

describe('Shared context', () => {
  const library = new ContextParamLibrary()
    .define('set (\\w+)', (ctx, value) => {
      ctx.value = value;
    })
    .define('look', (ctx) => {
      ctx.seen = (ctx.seen || []).concat(ctx.value);
    })
    .define('record step', (ctx) => {
      ctx.steps = (ctx.steps || []).concat(ctx.step);
    });

  it('should share assignments between the steps of a scenario', () => {
    const ctx = {};
    createInstance(library).run(['set x', 'look'], ctx);
    deq(ctx.seen, ['x']);
  });

  it('should share assignments between asynchronous steps', (_t, done) => {
    const ctx = {};
    const asynchronous = new ContextParamLibrary()
      .define('promise', async (ctx) => {
        ctx.promise = true;
      })
      .define('callback', (ctx, next) => {
        ctx.callback = ctx.promise;
        next();
      });
    createInstance(asynchronous).run(['promise', 'callback'], ctx, (err) => {
      ifError(err);
      eq(ctx.callback, true);
      done();
    });
  });

  it('should share assignments between runs with the same context', () => {
    const ctx = {};
    const yadda = createInstance(library);
    yadda.run('set x', ctx);
    yadda.run('look', ctx);
    deq(ctx.seen, ['x']);
  });

  it('should share assignments between steps when run without a context', () => {
    let seen;
    const observing = new ContextParamLibrary()
      .define('set', (ctx) => {
        ctx.value = 'x';
      })
      .define('look', (ctx) => {
        seen = ctx.value;
      });
    createInstance(observing).run(['set', 'look']);
    eq(seen, 'x');
  });

  it('should not share assignments between runs without a context', () => {
    const seen = [];
    const observing = new ContextParamLibrary().define('look and set', (ctx) => {
      seen.push(ctx.value);
      ctx.value = 'x';
    });
    const yadda = createInstance(observing, { other: 1 });
    yadda.run('look and set');
    yadda.run('look and set');
    deq(seen, [undefined, undefined]);
  });

  it('should share assignments made through this', () => {
    const ctx = {};
    const bound = new ContextBoundLibrary()
      .define('set', function () {
        this.value = 'x';
      })
      .define('look', function () {
        this.seen = this.value;
      });
    createInstance(bound).run(['set', 'look'], ctx);
    eq(ctx.seen, 'x');
  });

  it('should pass the original context to steps', () => {
    let received;
    class World {}
    const ctx = new World();
    createInstance(
      new ContextParamLibrary().define('look', (ctx) => {
        received = ctx;
      }),
    ).run('look', ctx);
    eq(received, ctx);
  });

  it('should share the properties of a Context', () => {
    const context = new Context({ value: 'x' });
    createInstance(library).run('look', context);
    deq(context.properties.seen, ['x']);
  });

  it('should add missing properties from the interpreter context', () => {
    const ctx = { value: 'scenario' };
    createInstance(library, { value: 'interpreter', other: 'interpreter' }).run('look', ctx);
    deq(ctx.seen, ['scenario']);
    eq(ctx.other, 'interpreter');
  });

  it('should not overwrite assignments with the interpreter context', () => {
    const ctx = {};
    const yadda = createInstance(library, { value: 'interpreter' });
    yadda.run('set x', ctx);
    yadda.run('look', ctx);
    deq(ctx.seen, ['x']);
  });

  it('should accept a Context as the interpreter context', () => {
    const ctx = {};
    createInstance(library, new Context({ value: 'interpreter' })).run('look', ctx);
    deq(ctx.seen, ['interpreter']);
  });

  it('should not modify the interpreter context', () => {
    const interpreter_context = { value: 'interpreter' };
    createInstance(library, interpreter_context).run(['set x', 'look']);
    deq(interpreter_context, { value: 'interpreter' });
  });

  it('should describe the current step', () => {
    const ctx = {};
    const yadda = createInstance(library);
    yadda.run(['record step', 'record step again'], ctx);
    yadda.run('record step finally', ctx);
    deq(ctx.steps, [{ name: 'record step' }, { name: 'record step again' }, { name: 'record step finally' }]);
  });

  it('should provide the original step object', () => {
    const ctx = {};
    const steps = [
      { name: 'record step', skip: () => {} },
      { name: 'record step again', skip: () => {} },
    ];
    createInstance(library).run(steps, ctx);
    eq(ctx.steps[0], steps[0]);
    eq(ctx.steps[1], steps[1]);
  });

  it('should report step names in events', () => {
    const events = [];
    const listener = (event) => events.push(event.data.scenario || event.data.step);
    EventBus.instance().on(/SCENARIO|STEP|EXECUTE/, listener);
    createInstance(library).run([{ name: 'look' }]);
    deq(events, [['look'], 'look', 'look']);
  });

  it('should report the shared context in events', () => {
    const ctx = {};
    const contexts = [];
    EventBus.instance().on(/SCENARIO|STEP|EXECUTE/, (event) => contexts.push(event.data.ctx));
    createInstance(library).run('look', ctx);
    eq(contexts.length, 3);
    eq(
      contexts.every((context) => context === ctx),
      true,
    );
  });

  it('should pass the options to a ContextParamLibrary step', (_t, done) => {
    const variadic = new ContextParamLibrary().define('foo', (...args) => args.at(-1)(), { mode: 'async' });
    createInstance(variadic).run('foo', {}, done);
  });

  it('should ignore macro contexts', () => {
    const ctx = { steps: [] };
    const define = (name) => English.localise(new ContextParamLibrary())[name]('look', (ctx) => ctx.steps.push(ctx.colour), { colour: 'green' });
    createInstance(define('define')).run('look', ctx);
    createInstance(define('given')).run('Given look', ctx);
    deq(ctx.steps, [undefined, undefined]);
  });

  it('should report a fourth argument', () => {
    const library = English.localise(new ContextParamLibrary());
    const message = 'Step [foo] was defined with four arguments. The context argument has been dropped in Yadda 4.0.0. See the upgrade guide for more details';
    throws(() => library.define('foo', () => {}, {}, { mode: 'async' }), { message });
    throws(() => library.define(['foo', 'bar'], () => {}, undefined, {}), { message });
    throws(() => library.given('foo', () => {}, {}, { mode: 'async' }), /was defined with four arguments/);
    library.define('foo', () => {}, {}, undefined);
  });

  it('should accept options', () => {
    const define = (...args) => new ContextParamLibrary().define('foo', () => {}, ...args);
    define();
    define(undefined);
    define(null);
    define({});
    define({ mode: undefined });
    define({ mode: 'sync' });
    define({ mode: 'async' });
    define({ mode: 'promise' });
  });
});
