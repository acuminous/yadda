const fn = require('./fn');
const $ = require('./Array');
const Context = require('./Context');
const RegularExpression = require('./RegularExpression');
const EventBus = require('./EventBus');

// Understands how to invoke a step. Subclasses override `assemble_args` to
// determine what a step function receives beyond the captured arguments.
const BaseMacro = function (signature, parsed_signature, macro = fn.async_noop, library, options = {}) {
  signature = normalise(signature);
  const signature_pattern = new RegularExpression(parsed_signature.pattern);
  const event_bus = EventBus.instance();

  this.library = library;

  this.is_identified_by = (other_signature) => signature === normalise(other_signature);

  this.can_interpret = (step) => signature_pattern.test(step);

  this.interpret = (step, scenario_context, next) => {
    const context = Context.properties_of(scenario_context);
    if (!next) return interpret_synchronously(step, context);
    convert(signature_pattern.groups(step), (err, args) => {
      if (err) return next(err);
      notify(step, context, args);
      const params = this.assemble_args(context, args);
      let result;
      try {
        result = fn.invoke(macro, context, is_sync(params) ? params : params.concat(next));
      } catch (err) {
        return next(err);
      }
      if (is_promise(result)) return result.then(fn.noargs(next)).catch(next);
      if (is_sync(params)) return next();
    });
  };

  const interpret_synchronously = (step, context) => {
    if (is_pending()) return interpret_pending(step, context);
    const args = convert_synchronously(step);
    check_synchronous(step, this.assemble_args(context, args));
    notify(step, context, args);
    const result = fn.invoke(macro, context, this.assemble_args(context, args));
    if (!is_promise(result)) return;
    result.then(fn.noop, fn.noop);
    report_asynchronous(step, 'returns a promise');
  };

  function interpret_pending(step, context) {
    convert(signature_pattern.groups(step), (err, args) => {
      if (err) throw err;
      notify(step, context, args);
    });
  }

  function convert_synchronously(step) {
    let outcome;
    convert(signature_pattern.groups(step), (err, args) => {
      outcome = outcome || { err: err, args: args };
    });
    if (!outcome) report_asynchronous(step, 'has an asynchronous converter');
    if (outcome.err) throw outcome.err;
    return outcome.args;
  }

  function check_synchronous(step, params) {
    if (options.mode === 'sync') return;
    if (options.mode === 'promise' || fn.is_async(macro)) report_asynchronous(step, 'returns a promise');
    if (!is_sync(params)) report_asynchronous(step, 'expects a callback');
  }

  function report_asynchronous(step, reason) {
    throw new Error(`Step [${step}] ${reason}, but run() was called without a callback. Pass a callback to wait for asynchronous steps, e.g. yadda.run(steps, context, callback)`);
  }

  function notify(step, context, args) {
    event_bus.send(EventBus.ON_EXECUTE, { step: step, ctx: context, pattern: signature_pattern.toString(), args: args });
  }

  function is_pending() {
    return macro === fn.async_noop;
  }

  this.is_sibling = (other_macro) => other_macro?.defined_in(library);

  this.defined_in = (other_library) => library === other_library;

  this.levenshtein_signature = () => signature_pattern.without_expressions();

  this.toString = () => signature;

  function is_promise(result) {
    if (options.mode) return options.mode === 'promise';
    return result?.then;
  }

  function is_sync(params) {
    if (options.mode) return options.mode === 'sync';
    return !is_pending() && macro.length !== params.length + 1;
  }

  function normalise(signature) {
    return new RegExp(signature).toString();
  }

  function convert(args, next) {
    let index = 0;
    return $(parsed_signature.converters)
      .collect((converter) => (callback) => {
        const start = index;
        index += fn.arity(converter);
        const values = args.slice(start, index);
        if (fn.is_async(converter)) return converter.apply(null, values).then((result) => callback(null, result), callback);
        converter.apply(null, values.concat(callback));
      })
      .collect_async((converter, _index, callback) => {
        converter(callback);
      }, next);
  }

  event_bus.send(EventBus.ON_DEFINE, { signature: signature, pattern: signature_pattern.toString() });
};

module.exports = BaseMacro;
