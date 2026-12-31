const assert = require('node:assert');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

const dictionary = new Yadda.Dictionary().define('NUM', /(\d+)/, Yadda.converters.integer);

class Wall {
  constructor(bottles) {
    this.bottles = bottles;
  }

  fall(n) {
    this.bottles -= n;
  }
}

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .define('Sing $NUM $COLOUR bottles', (ctx, number_of_bottles, colour, next) => {
    const steps = [`Given ${number_of_bottles} ${colour} bottles are standing on the wall`, `When 1 ${colour} bottle accidentally falls`, `Then there are ${number_of_bottles - 1} ${colour} bottles standing on the wall`];
    ctx.yadda.run(steps, { state: ctx.state }, next);
  })

  .given('$NUM $COLOUR bottles are standing on the wall', (ctx, number_of_bottles, colour) => {
    ctx.state.wall = new Wall(number_of_bottles);
  })

  .when('$NUM $COLOUR bottle accidentally falls', (ctx, number_of_falling_bottles, colour) => {
    ctx.state.wall.fall(number_of_falling_bottles);
  })

  .then('there (?:are|are still) $NUM $COLOUR bottles standing on the wall', (ctx, number_of_bottles, colour) => {
    assert.equal(ctx.state.wall.bottles, number_of_bottles);
  });
