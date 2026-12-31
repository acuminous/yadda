const Yadda = require('yadda');
Yadda.plugins.mocha.StepLevelPlugin.init();

new Yadda.FeatureFileSearch('features').each((file) => {
  featureFile(file, (feature) => {
    const library = require('./bottles-library');
    const yadda = Yadda.createInstance(library);

    scenarios(feature.scenarios, (scenario) => {
      const state = {};
      steps(scenario.steps, (step, done) => {
        yadda.run(step, { state, step }, done);
      });
    });

    rules(feature.rules, (rule) => {
      scenarios(rule.scenarios, (scenario) => {
        const state = {};
        steps(scenario.steps, (step, done) => {
          yadda.run(step, { state, step }, done);
        });
      });
    });
  });
});
