const { describe, it } = require('node:test');
const { deepEqual: deq, equal: eq, throws, ifError } = require('node:assert');
const { ContextBoundLibrary, ContextParamLibrary, Dictionary, EventBus, converters, createInstance } = require('../lib/index');

describe('Running without a callback', () => {
  const HELP = 'but run() was called without a callback. Pass a callback to wait for asynchronous steps, e.g. yadda.run(steps, context, callback)';

  function run(fn, options, dictionary) {
    const executed = [];
    const library = new ContextParamLibrary(dictionary).define('slow $value', fn, options).define('fast', () => executed.push('fast'));
    createInstance(library).run(['slow 1', 'fast'], {});
    return executed;
  }

  function assert_reported(reason, ...definition) {
    throws(() => run(...definition), { message: `Step [slow 1] ${reason}, ${HELP}` });
  }

  it('should report async functions without executing them', () => {
    let executed = false;
    assert_reported('returns a promise', async () => {
      executed = true;
    });
    eq(executed, false);
  });

  it('should report steps which return a promise', () => {
    assert_reported('returns a promise', () => Promise.resolve());
    assert_reported('returns a promise', () => ({ then: () => {} }));
  });

  it('should not leave a rejection unhandled', async () => {
    const rejections = [];
    const listener = (err) => rejections.push(err);
    process.on('unhandledRejection', listener);
    assert_reported('returns a promise', () => Promise.reject(new Error('Oh Noes!')));
    await new Promise((resolve) => setTimeout(resolve, 10));
    process.off('unhandledRejection', listener);
    deq(rejections, []);
  });

  it('should report steps which expect a callback without executing them', () => {
    let executed = false;
    assert_reported('expects a callback', (_ctx, _value, _next) => {
      executed = true;
    });
    eq(executed, false);
  });

  it('should report steps with an asynchronous mode', () => {
    assert_reported('expects a callback', () => {}, { mode: 'async' });
    assert_reported('returns a promise', () => {}, { mode: 'promise' });
  });

  it('should report steps in a ContextBoundLibrary', () => {
    const library = new ContextBoundLibrary().define('slow', (_next) => {});
    throws(() => createInstance(library).run('slow'), /Step \[slow\] expects a callback/);
  });

  it('should report asynchronous converters without executing the step', async () => {
    let executed = false;
    const step = () => {
      executed = true;
    };
    const late = (value, cb) => setTimeout(cb, 1, null, value);
    const failing = async (_value) => {
      throw new Error('Oh Noes!');
    };
    for (const converter of [async (value) => value, failing, late]) {
      assert_reported('has an asynchronous converter', step, {}, new Dictionary().define('value', /(\d)/, converter));
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
    eq(executed, false);
  });

  it('should not send an execute event for steps which are not executed', () => {
    const events = [];
    EventBus.instance().on(EventBus.ON_EXECUTE, (event) => events.push(event));
    assert_reported('returns a promise', async () => {});
    deq(events, []);
  });

  it('should throw errors from converters', () => {
    const converter = (_value, cb) => cb(new Error('Oh Noes!'));
    throws(() => run(() => {}, {}, new Dictionary().define('value', /(\d)/, converter)), /^Error: Oh Noes!$/);
  });

  it('should throw errors from steps with a converter that catches errors', () => {
    const library = new ContextParamLibrary(new Dictionary().define('table', /([^\u0000]*)/, converters.table)).define('data $table', () => {
      throw new Error('Oh Noes!');
    });
    throws(() => createInstance(library).run('data a|b\n1|2'), /^Error: Oh Noes!$/);
  });

  it('should tolerate synchronous steps', () => {
    deq(
      run(() => {}),
      ['fast'],
    );
    deq(
      run((_ctx, _value) => {}),
      ['fast'],
    );
  });

  it('should tolerate asynchronous steps when the mode is synchronous', () => {
    deq(
      run(async () => {}, { mode: 'sync' }),
      ['fast'],
    );
    deq(
      run((_ctx, _value, _unused) => {}, { mode: 'sync' }),
      ['fast'],
    );
  });

  it('should tolerate pending steps', () => {
    deq(run(), ['fast']);
    deq(run(undefined, { mode: 'async' }), ['fast']);
  });

  it('should tolerate pending steps with asynchronous converters', async () => {
    const events = [];
    EventBus.instance().on(EventBus.ON_EXECUTE, (event) => events.push(event.data.step));
    const dictionary = new Dictionary().define('value', /(\d)/, async (value) => value);
    deq(run(undefined, undefined, dictionary), ['fast']);
    await new Promise((resolve) => setTimeout(resolve, 10));
    deq(events, ['fast', 'slow 1']);
  });

  it('should use the first outcome of a converter', () => {
    const converter = (value, cb) => {
      cb(new Error('Oh Noes!'));
      cb(null, value);
    };
    throws(() => run(() => {}, {}, new Dictionary().define('value', /(\d)/, converter)), /^Error: Oh Noes!$/);
  });

  it('should let listeners change the arguments', () => {
    let received;
    EventBus.instance().on(EventBus.ON_EXECUTE, (event) => {
      if (event.data.step === 'slow 1') event.data.args[0] = 'changed';
    });
    run((_ctx, value) => {
      received = value;
    });
    eq(received, 'changed');
  });

  it('should accept an async callback in place of the context', (_t, done) => {
    const library = new ContextParamLibrary().define('slow', async () => {});
    createInstance(library).run('slow', async (err) => {
      ifError(err);
      done();
    });
  });
});
