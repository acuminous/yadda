const Yadda = require('yadda');
Yadda.plugins.mocha.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each(function (file) {
  featureFile(file, function (feature) {
    const library = require('./bottles-library');
    const yadda = Yadda.createInstance(library);

    scenarios(feature, function (scenario) {
      const state = {};
      steps(scenario, function (step) {
        yadda.run(step, { state });
      });
    });

    rules(feature, function (rule) {
      scenarios(rule, function (scenario) {
        const state = {};
        steps(scenario, function (step) {
          yadda.run(step, { state });
        });
      });
    });
  });
});
