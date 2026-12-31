const Yadda = require('yadda');
const cellarLibrary = require('./steps/cellar-library');
const orderingLibrary = require('./steps/ordering-library');

const { featureFile, rules, scenarios, steps } = Yadda.plugins.nodetest.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const yadda = Yadda.createInstance([cellarLibrary, orderingLibrary]);

    // Scenarios outside a rule are listed separately from those inside one
    runScenarios(feature.scenarios);
    rules(feature.rules, (rule) => runScenarios(rule.scenarios));

    function runScenarios(list) {
      scenarios(list, (scenario) => {
        // Each scenario starts with its own empty state. It has to be a nested
        // object because Yadda gives every step a fresh copy of the context.
        const state = {};
        steps(scenario.steps, (step, done) => {
          yadda.run(step, { state }, done);
        });
      });
    }
  });
});
