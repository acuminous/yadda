const assert = require('node:assert');
const Yadda = require('yadda');

const { English } = Yadda.localisation;
const { converters } = Yadda;

const dictionary = new Yadda.Dictionary()
  .define('integer', /(\d+)/, converters.integer)
  .define('float', /(\d+\.\d+)/, converters.float)
  .define('date', /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)/, converters.date)
  .define('period', /(\d+) (days|months|years)/, (quantity, units, cb) => {
    cb(null, { quantity: parseInt(quantity, 10), units });
  });

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .define('Expect $integer to be an integer', (ctx, i) => {
    assert(Number.isInteger(i));
  })

  .define('Expect $float to be a float', (ctx, f) => {
    assert.equal(typeof f, 'number');
    assert(!Number.isInteger(f));
  })

  .define('Expect $date to be a date', (ctx, d) => {
    assert(d instanceof Date);
  })

  .define('Expect $period to have a quantity of $integer and units of $units', (ctx, period, quantity, units) => {
    assert.equal(period.quantity, quantity);
    assert.equal(period.units, units);
  });
