const assert = require('node:assert');
const babel = require('babel');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

// Deliberately shared between scenarios, to check each case is only used once.
// Anything belonging to a single scenario should live on the context instead.
const cases = new Set();

const dictionary = new Yadda.Dictionary().define('CASE', /(\w+)/, unique).define('CODE', /([^\u0000]*)/);

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('I need to transpile $CASE', (ctx, description) => {
    ctx.state.description = description;
  })

  .when('EcmaScript6=$CODE', (ctx, code) => {
    ctx.state.code = code;
  })

  .then('EcmaScript5=$CODE', (ctx, expected) => {
    const { description, code } = ctx.state;
    const actual = babel.transform(code, { filename: description, compact: false }).code;
    assert.equal(actual.trim(), expected.trim());
  });

function unique(key, next) {
  if (cases.has(key)) return next(new Error(`case: ${key} is not unique`));
  cases.add(key);
  next(null, key);
}
