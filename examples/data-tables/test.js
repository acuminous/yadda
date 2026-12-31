const Yadda = require('yadda');
const { featureFile, scenarios, steps } = Yadda.plugins.nodetest.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const library = require('./library');

    const yadda = Yadda.createInstance(library);

    scenarios(feature.scenarios, (scenario) => {
      const state = {};
      steps(scenario.steps, (step) => {
        yadda.run(step, { state });
      });
    });
  });
});
