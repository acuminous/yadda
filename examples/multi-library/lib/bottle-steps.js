const assert = require('node:assert');
const Yadda = require('yadda');
const dictionary = require('./dictionary');
const Wall = require('./Wall');

const { English } = Yadda.localisation;

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('$NUM green bottles are standing on the wall', (ctx, number_of_bottles) => {
    ctx.state.wall = new Wall(number_of_bottles);
  })

  .when('$NUM green bottle accidentally falls', (ctx, number_of_falling_bottles) => {
    ctx.state.wall.fall(number_of_falling_bottles);
  })

  .then('there (?:are|are still) $NUM green bottles standing on the wall', (ctx, number_of_bottles) => {
    assert.equal(ctx.state.wall.items, number_of_bottles);
  });
