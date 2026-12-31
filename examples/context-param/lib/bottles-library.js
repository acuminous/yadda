const Yadda = require('yadda');
const assert = require('assert');

// A ContextParamLibrary passes the scenario context as the first argument to
// every step, so steps can be written as arrow functions and never need `this`.
module.exports = Yadda.localisation.English.localise(new Yadda.ContextParamLibrary())

  .given('a wall with $NUM green bottles', (ctx, number) => {
    ctx.wall = { bottles: Number(number) };
  })

  .when('$NUM green bottle accidentally falls', (ctx, number) => {
    ctx.wall.bottles -= Number(number);
  })

  .then('there are $NUM green bottles standing on the wall', (ctx, number) => {
    assert.equal(ctx.wall.bottles, Number(number));
  })

  .given('the bottle supplier is unavailable', (ctx) => {
    // Yadda sets ctx.step to the current step, which the plugin lets you skip
    ctx.step.skip();
  })

  .then('the delivery is recorded', () => {
    assert.fail('This step should have been skipped');
  });
