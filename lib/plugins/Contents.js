const $ = require('../Array');
const Source = require('./Source');

// Understands what is inside a feature or rule, and whether a feature's rules were overlooked
module.exports = function Contents() {
  let requires_rules = false;
  let requested_rules = false;

  this.get_scenarios = (subject) => {
    if (subject?.scenarios && subject.rules?.length) requires_rules = true;
    return $(subject?.scenarios || subject);
  };

  this.get_rules = (subject) => {
    requested_rules = true;
    return $(subject?.rules || subject);
  };

  this.check = (feature, iterator) => {
    requires_rules = requested_rules = false;
    iterator(feature);
    if (requires_rules && !requested_rules) throw Source.locate_error(new Error(describe_overlooked_rules(feature)), feature.source);
  };

  function describe_overlooked_rules(feature) {
    return `Feature [${feature.title}] has rules, but their scenarios would not be run. Add rules(feature, ...) to run them, or use scenarios(feature.scenarios, ...) to run only the top-level scenarios.`;
  }
};
