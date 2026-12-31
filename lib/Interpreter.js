const Affinity = require('./Affinity');
const Competition = require('./Competition');
const Context = require('./Context');
const Step = require('./Step');
const EventBus = require('./EventBus');
const $ = require('./Array');
const fn = require('./fn');

// Understands a scenario
const Interpreter = function (libraries, options) {
  libraries = $(libraries);
  const event_bus = EventBus.instance();
  const affinity = Affinity.create(options?.affinity);

  this.requires = function (libs) {
    libraries.push_all(libs);
    return this;
  };

  this.validate = (scenario, scenario_context) => {
    const rehearsal = {};
    affinity.remember(rehearsal, affinity.recall(Context.properties_of(scenario_context)));
    const results = $(Step.name_of(scenario)).collect((step) => {
      const report = this.rank_macros(step, affinity.recall(rehearsal)).validate();
      affinity.remember(rehearsal, report.winner);
      return report;
    });
    if (results.find(by_invalid_step)) throw new Error(`Scenario cannot be interpreted\n${results.collect(validation_report).join('\n')}`);
  };

  function by_invalid_step(result) {
    return !result.valid;
  }

  function validation_report(result) {
    return result.step + (result.valid ? '' : ` <-- ${result.reason}`);
  }

  this.interpret = (scenario, scenario_context, next) => {
    const context = Context.properties_of(scenario_context);
    event_bus.send(EventBus.ON_SCENARIO, { scenario: Step.name_of(scenario), ctx: context });
    const iterator = make_step_iterator(context, next);
    $(scenario).each_async(iterator, next);
  };

  const make_step_iterator = (scenario_context, next) => {
    const iterator = (step, _index, callback) => {
      this.interpret_step(step, scenario_context, callback);
    };
    return next ? iterator : fn.asynchronize(null, iterator);
  };

  this.interpret_step = function (step, scenario_context, next) {
    const context = Context.properties_of(scenario_context);
    const name = Step.name_of(step);
    context.step = Step.to_object(step);
    event_bus.send(EventBus.ON_STEP, { step: name, ctx: context });
    const macro = this.rank_macros(name, affinity.recall(context)).clear_winner();
    const remember = () => affinity.remember(context, macro);
    remember();
    macro.interpret(name, context, next && fn.before(remember, next));
    if (!next) remember();
  };

  this.rank_macros = (step, previous_macro) => new Competition(step, compatible_macros(step), previous_macro);

  const compatible_macros = (step) => libraries.inject([], (macros, library) => macros.concat(library.find_compatible_macros(step)));
};

module.exports = Interpreter;
