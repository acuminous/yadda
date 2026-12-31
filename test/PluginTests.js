const { describe, it } = require('node:test');
const { equal: eq, deepEqual: deq, throws, doesNotThrow } = require('node:assert');
const { parsers, plugins } = require('../lib/index');

const OVERLOOKED = /^Error: Feature \[Bottles\] has rules, but their scenarios would not be run/;

describe('Plugins', () => {
  const with_rule = parse(['Feature: Bottles', 'Scenario: One', '  Given A', 'Rule: Fragile', 'Scenario: Two', '  Given B']);
  const without_rule = parse(['Feature: Bottles', 'Scenario: One', '  Given A']);

  suite('nodetest StepLevelPlugin', (container) => plugins.nodetest.StepLevelPlugin.init({ runner: container }));
  suite('nodetest ScenarioLevelPlugin', (container) => plugins.nodetest.ScenarioLevelPlugin.init({ runner: container }));
  suite('mocha StepLevelPlugin', (container) => init_mocha(plugins.mocha.StepLevelPlugin, container));
  suite('mocha ScenarioLevelPlugin', (container) => init_mocha(plugins.mocha.ScenarioLevelPlugin, container));

  function suite(name, init) {
    describe(name, () => {
      it('should iterate the scenarios and rules of a feature', () => {
        const { titles, helpers } = create(init);
        helpers.feature(with_rule, (feature) => {
          helpers.scenarios(feature, () => {});
          helpers.rules(feature, (rule) => helpers.scenarios(rule, () => {}));
        });
        deq(titles, ['Bottles', 'One', 'Fragile', 'Two']);
      });

      it('should iterate arrays of scenarios and rules', () => {
        const { titles, helpers } = create(init);
        helpers.feature(with_rule, (feature) => {
          helpers.scenarios(feature.scenarios, () => {});
          helpers.rules(feature.rules, (rule) => helpers.scenarios(rule.scenarios, () => {}));
        });
        deq(titles, ['Bottles', 'One', 'Fragile', 'Two']);
      });

      it('should iterate a single scenario and rule', () => {
        const { titles, helpers } = create(init);
        helpers.scenario(with_rule.scenarios[0], () => {});
        helpers.rule(with_rule.rules[0], () => {});
        deq(titles, ['One', 'Fragile']);
      });

      it('should report overlooked rules', () => {
        const { helpers } = create(init);
        throws(() => helpers.feature(with_rule, (feature) => helpers.scenarios(feature, () => {})), OVERLOOKED);
      });

      it('should report the source of overlooked rules', () => {
        const { helpers } = create(init);
        const feature = { ...with_rule, source: { file: 'bottles.feature', line: 1 } };
        throws(
          () => helpers.feature(feature, () => helpers.scenarios(feature, () => {})),
          (err) => err.stack.includes('\n    at bottles.feature:1\n'),
        );
      });

      it('should report overlooked rules after a feature whose rules were not overlooked', () => {
        const { helpers } = create(init);
        helpers.feature(with_rule, (feature) => {
          helpers.rules(feature, () => {});
          helpers.scenarios(feature, () => {});
        });
        throws(() => helpers.feature(with_rule, (feature) => helpers.scenarios(feature, () => {})), OVERLOOKED);
      });

      it('should not report rules which were filtered', () => {
        const { helpers } = create(init);
        doesNotThrow(() =>
          helpers.feature(with_rule, (feature) => {
            helpers.scenarios(feature, () => {});
            helpers.rules(
              feature.rules.filter(() => false),
              () => {},
            );
          }),
        );
      });

      it('should not report overlooked rules when given an array of scenarios', () => {
        const { titles, helpers } = create(init);
        helpers.feature(with_rule, (feature) => helpers.scenarios(feature.scenarios, () => {}));
        deq(titles, ['Bottles', 'One']);
      });

      it('should not report overlooked rules when there are none', () => {
        const { titles, helpers } = create(init);
        helpers.feature(without_rule, (feature) => helpers.scenarios(feature, () => {}));
        eq(titles.length, 2);
      });
    });
  }

  function init_mocha(plugin, container) {
    plugin.init({ container });
    return container;
  }

  function create(init) {
    const titles = [];
    const container = {
      describe: (title, ...args) => {
        titles.push(title);
        args.pop()();
      },
      it: (title) => titles.push(title),
    };
    return { titles, helpers: init(container) };
  }

  function parse(lines) {
    return new parsers.FeatureParser().parse(lines.join('\n'));
  }
});
