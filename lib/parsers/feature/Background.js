const Handlers = require('./Handlers');
const Steps = require('./Steps');

// Understands a set of steps shared between scenarios
const Background = function (title, feature) {
  const handlers = new Handlers();
  const steps = new Steps(handlers, {
    annotation: stash_annotation,
    scenario: start_scenario,
    rule: start_scenario,
  });

  function stash_annotation(event, annotation, line_number) {
    validate();
    return feature.on(event, annotation, line_number);
  }

  function start_scenario(event, data, line_number) {
    validate();
    return feature.on(event, data, line_number);
  }

  function validate() {
    if (steps.is_empty()) throw new Error('Background requires one or more steps');
  }

  this.on = function (event, data, line_number) {
    return handlers.find(event).handle(event, data, line_number) || this;
  };

  this.export = () => steps.export();
};

// Understands the absence of a background
const NullBackground = function () {
  const handlers = new Handlers();

  this.on = function (event, data, line_number) {
    return handlers.find(event).handle(event, data, line_number) || this;
  };

  this.export = () => ({
    steps: [],
    step_lines: [],
  });
};

// Understands the combination of a feature and a rule background
const MergedBackground = function (outer, inner) {
  const handlers = new Handlers();

  this.on = function (event, data, line_number) {
    return handlers.find(event).handle(event, data, line_number) || this;
  };

  this.export = () => ({
    steps: outer.export().steps.concat(inner.export().steps),
    step_lines: outer.export().step_lines.concat(inner.export().step_lines),
  });
};

module.exports = { Background: Background, NullBackground: NullBackground, MergedBackground: MergedBackground };
