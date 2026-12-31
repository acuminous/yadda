const Yadda = require('yadda');
Yadda.plugins.mocha.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each(function (file) {
  featureFile(file, function (feature) {
    const library = require('./bottles-library');
    const yadda = Yadda.createInstance(library);

    scenarios(feature.scenarios, function (scenario) {
      const state = {};
      steps(scenario.steps, function (step) {
        yadda.run(step, { state });
      });
    });

    rules(feature.rules, function (rule) {
      scenarios(rule.scenarios, function (scenario) {
        const state = {};
        steps(scenario.steps, function (step) {
          yadda.run(step, { state });
        });
      });
    });
  });
});
