const Interpreter = require('./Interpreter');
const Context = require('./Context');
const fn = require('./fn');

const Yadda = function (libraries, interpreter_context, options) {
  if (!(this instanceof Yadda)) {
    return new Yadda(libraries, interpreter_context, options);
  }

  this.interpreter = new Interpreter(libraries, options);

  this.requires = function (libraries) {
    this.interpreter.requires(libraries);
    return this;
  };

  this.yadda = function (scenario, scenario_context, next) {
    if (arguments.length === 0) return this;
    if (arguments.length === 2 && fn.is_function(scenario_context)) return this.yadda(scenario, {}, scenario_context);
    const steps = scenario ? [].concat(scenario) : scenario;
    const context = share_interpreter_context(scenario_context);
    this.interpreter.validate(steps, context);
    this.interpreter.interpret(steps, context, next);
  };

  // Not everyone shares my sense of humour re the recursive api :(
  // See https://github.com/acuminous/yadda/issues/111
  this.run = this.yadda;

  function share_interpreter_context(scenario_context) {
    const context = Context.properties_of(scenario_context);
    const defaults = Context.properties_of(interpreter_context);
    for (const key in defaults) {
      if (!(key in context)) context[key] = defaults[key];
    }
    return context;
  }
};

module.exports = Yadda;
