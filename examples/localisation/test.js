const Yadda = require('yadda');
Yadda.localisation.default = Yadda.localisation.Pirate;
const { featureFile, scenarios, steps } = Yadda.plugins.nodetest.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const library = require('./bottles-library');
    const yadda = Yadda.createInstance(library);

    scenarios(feature.scenarios, (scenario) => {
      const state = {};
      steps(scenario.steps, (step, done) => {
        yadda.run(step, { state }, done);
      });
    });
  });
});
