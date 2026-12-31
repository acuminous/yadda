const Yadda = require('yadda');
const cellarLibrary = require('./steps/cellar-library');
const orderingLibrary = require('./steps/ordering-library');

const { featureFile, rules, scenarios, steps } = Yadda.plugins.nodetest.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const yadda = Yadda.createInstance([cellarLibrary, orderingLibrary]);

    // Scenarios outside a rule are listed separately from those inside one
    runScenarios(feature);
    rules(feature, (rule) => runScenarios(rule));

    function runScenarios(subject) {
      scenarios(subject, (scenario) => {
        // The steps of a scenario share a context, so each scenario needs its own
        const ctx = {};
        steps(scenario, (step, done) => {
          yadda.run(step, ctx, done);
        });
      });
    }
  });
});
