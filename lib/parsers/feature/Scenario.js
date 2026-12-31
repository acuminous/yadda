// Understands a scenario
module.exports = (registry) => {
  return function Scenario(title, background, annotations, feature, line) {
    const description = [];
    const handlers = new registry.Handlers();
    const steps = new registry.Steps(handlers, {
      annotation: start_scenario,
      scenario: start_scenario,
      rule: start_scenario,
      examples: start_examples,
    });
    let examples;
    const _this = this;

    function start_scenario(event, data, line_number) {
      validate();
      return feature.on(event, data, line_number);
    }

    function start_examples(event, data, line_number) {
      validate();
      examples = new registry.Examples(_this);
      return examples;
    }

    function validate() {
      if (steps.is_empty()) throw new Error('Scenario requires one or more steps');
    }

    this.on = function (event, data, line_number) {
      return handlers.find(event).handle(event, data, line_number) || this;
    };

    this.export = () => {
      validate();
      const inherited = background.export();
      const own = steps.export();
      const result = {
        title: title,
        annotations: annotations.export(),
        description: description,
        steps: inherited.steps.concat(own.steps),
        source: { line: line, steps: inherited.step_lines.concat(own.step_lines) },
      };
      return examples ? examples.expand(result) : result;
    };
  };
};
