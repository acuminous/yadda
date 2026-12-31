const assert = require('node:assert');
const Yadda = require('yadda');
const dictionary = require('./dictionary');
const Wall = require('./Wall');

const { English } = Yadda.localisation;

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('$NUM green vases are standing on the wall', (ctx, number_of_vases) => {
    ctx.state.wall = new Wall(number_of_vases);
  })

  .when('$NUM green vase accidentally falls', (ctx, number_of_falling_vases) => {
    ctx.state.wall.fall(number_of_falling_vases);
  })

  .then('there (?:are|are still) $NUM green vases standing on the wall', (ctx, number_of_vases) => {
    assert.equal(ctx.state.wall.items, number_of_vases);
  });
