const Yadda = require('yadda');
const { featureFile, scenarios, steps } = Yadda.plugins.nodetest.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const library = require('./lib/bottles-library');
    const yadda = Yadda.createInstance(library);

    scenarios(feature, (scenario) => {
      // Every step in the scenario shares this context
      const ctx = {};
      steps(scenario, (step, done) => {
        yadda.run(step, ctx, done);
      });
    });
  });
});
