const Yadda = require('yadda');
const { MarkdownFeatureFileParser } = Yadda.parsers;
const { featureFile, rules, scenarios, steps } = Yadda.plugins.nodetest.StepLevelPlugin.init({ parser: new MarkdownFeatureFileParser() });

const markdownFeatures = new Yadda.FileSearch(['features'], /.*\.feature\.md$/);

markdownFeatures.each((file) => {
  featureFile(file, (feature) => {
    const yadda = Yadda.createInstance(require('./library'));

    runScenarios(feature);
    rules(feature, (rule) => runScenarios(rule));

    function runScenarios(subject) {
      scenarios(subject, (scenario) => {
        const state = {};
        steps(scenario, (step) => {
          yadda.run(step, { state });
        });
      });
    }
  });
});
