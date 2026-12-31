const Yadda = require('yadda');
Yadda.plugins.mocha.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const library = require('./bottles-library');
    const yadda = Yadda.createInstance(library);

    scenarios(feature, (scenario) => {
      const ctx = {};
      steps(scenario, (step, done) => {
        yadda.run(step, ctx, done);
      });
    });

    rules(feature, (rule) => {
      scenarios(rule, (scenario) => {
        const ctx = {};
        steps(scenario, (step, done) => {
          yadda.run(step, ctx, done);
        });
      });
    });
  });
});
