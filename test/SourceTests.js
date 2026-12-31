const { describe, it } = require('node:test');
const path = require('node:path');
const { equal: eq, deepEqual: deq } = require('node:assert');
const { parsers } = require('../lib/index');

describe('Source locations', () => {
  const specification = [
    'Feature: Bottles',
    '',
    '  Background:',
    '    Given a wall',
    '',
    '  Scenario: One falls',
    '    Given 100 bottles',
    '    ---',
    '    green',
    '    ---',
    '    When 1 falls',
    '',
    '  Scenario: [N] fall',
    '    When [N] fall',
    '    Where:',
    '      N',
    '      1',
    '      2',
    '',
    '  Rule: Bottles break',
    '',
    '    Background:',
    '      Given a hard floor',
    '',
    '    Scenario: One breaks',
    '      When 1 falls',
  ].join('\n');

  it('should report the line of features, rules and scenarios', () => {
    const feature = parse(specification);
    eq(feature.source.line, 1);
    eq(feature.scenarios[0].source.line, 6);
    eq(feature.rules[0].source.line, 20);
    eq(feature.rules[0].scenarios[0].source.line, 25);
  });

  it('should report the line of each step, including background and multiline steps', () => {
    const scenario = parse(specification).scenarios[0];
    deq(scenario.steps, ['Given a wall', 'Given 100 bottles\ngreen', 'When 1 falls']);
    deq(scenario.source.steps, [4, 7, 11]);
  });

  it('should report the line of steps from feature and rule backgrounds', () => {
    deq(parse(specification).rules[0].scenarios[0].source.steps, [4, 23, 26]);
  });

  it('should report the line of steps expanded from an example table', () => {
    const [, first, second] = parse(specification).scenarios;
    deq(first.source, { line: 13, steps: [4, 14] });
    deq(second.source, { line: 13, steps: [4, 14] });
  });

  it('should report the line of a scenario without a feature', () => {
    const feature = parse('\nScenario: A\n  Given A');
    eq(feature.source.line, 2);
    deq(feature.scenarios[0].source, { line: 2, steps: [3] });
  });

  it('should report lines from markdown', () => {
    const feature = new parsers.MarkdownFeatureParser().parse('# Feature: F\n\n<!--\nhidden\n-->\n\n## Scenario: S\n\n- Given A:\n\n  | a |\n  |---|\n  | 1 |\n\n- Then B\n');
    deq(feature.scenarios[0].source, { line: 7, steps: [9, 15] });
  });

  it('should report the file when parsing from a file', () => {
    const file = path.join(__dirname, 'features', 'rule', 'feature_with_top_level_and_rule_scenarios.feature');
    const feature = new parsers.FeatureFileParser().parse(file);
    const scenarios = feature.scenarios.concat(feature.rules.flatMap((rule) => rule.scenarios));
    [feature].concat(feature.rules, scenarios).forEach((subject) => {
      eq(subject.source.file, file);
    });
  });

  function parse(text) {
    return new parsers.FeatureParser().parse(text);
  }
});
