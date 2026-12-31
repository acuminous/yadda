const Yadda = require('yadda');

const { integer } = Yadda.converters;

// The vocabulary of the domain, shared by every library. Values are converted
// here, so steps receive numbers rather than strings.
module.exports = new Yadda.Dictionary()
  .define('wine', /([A-Z][^"]* "[^"]+" \d{4})/) // e.g. Sancerre "Les Baronnes" 2023
  .define('quantity', /(\d+)/, integer)
  .define('age', /(\d+)/, integer);
