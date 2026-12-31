const fs = require('node:fs');

// Understands reading a specification from a file and delegating to a parser
const BaseFileParser = function (parser) {
  this.parse = (file, next) => {
    const text = fs.readFileSync(file, 'utf8');
    const feature = add_file(parser.parse(text), file);
    return next?.(feature) || feature;
  };

  function add_file(feature, file) {
    const scenarios = feature.scenarios.concat(feature.rules.flatMap((rule) => rule.scenarios));
    [feature].concat(feature.rules, scenarios).forEach((subject) => {
      subject.source.file = file;
    });
    return feature;
  }
};

module.exports = BaseFileParser;
