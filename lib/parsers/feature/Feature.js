const $ = require('../../Array');
const StringUtils = require('../../StringUtils');
const fn = require('../../fn');

// Understands a feature
module.exports = (registry) => {
  return function Feature(title, annotations, stashed_annotations, line) {
    const description = [];
    const scenarios = [];
    const rules = [];
    let background = new registry.NullBackground();
    const handlers = new registry.Handlers({
      text: capture_description,
      blank: fn.noop,
      annotation: stash_annotation,
      scenario: start_scenario,
      background: start_background,
      rule: start_rule,
    });
    const _this = this;

    function start_background(event, title) {
      background = new registry.Background(title, _this);
      stashed_annotations = new registry.Annotations();
      return background;
    }

    function stash_annotation(event, annotation) {
      handlers.unregister('background', 'text');
      stashed_annotations.stash(annotation.key, annotation.value);
    }

    function capture_description(event, text) {
      description.push(StringUtils.trim(text));
    }

    function start_scenario(event, title, line_number) {
      const scenario = new registry.Scenario(title, background, stashed_annotations, _this, line_number);
      scenarios.push(scenario);
      stashed_annotations = new registry.Annotations();
      return scenario;
    }

    function start_rule(event, title, line_number) {
      const rule = new registry.Rule(title, stashed_annotations, _this, background, line_number);
      rules.push(rule);
      stashed_annotations = new registry.Annotations();
      return rule;
    }

    function validate() {
      if (scenarios.length === 0 && rules.length === 0) throw new Error('Feature requires one or more scenarios');
    }

    this.on = function (event, data, line_number) {
      return handlers.find(event).handle(event, data, line_number) || this;
    };

    this.export = () => {
      validate();
      return {
        title: title,
        annotations: annotations.export(),
        description: description,
        source: { line: line },
        scenarios: $(scenarios)
          .collect((scenario) => scenario.export())
          .flatten()
          .naked(),
        rules: $(rules)
          .collect((rule) => rule.export())
          .naked(),
      };
    };
  };
};
