const assert = require('node:assert');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

const dictionary = new Yadda.Dictionary().define('NUM', /(\d+)/, Yadda.converters.integer);

class Wall {
  constructor(bottles = 0) {
    this.bottles = bottles;
  }

  fall(n) {
    this.bottles -= n;
  }
}

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('An unused step')

  .given(['Another unused step', 'Yet $another unused step'])

  .given('a $NUM foot wall', (ctx, height) => {
    ctx.state.wall = new Wall();
  })

  .given('$NUM green bottles are standing on the wall', (ctx, number_of_bottles) => {
    ctx.state.wall.bottles = number_of_bottles;
  })

  .when('$NUM green bottle accidentally falls', (ctx, number_of_falling_bottles) => {
    ctx.state.wall.fall(number_of_falling_bottles);
  })

  .then('there (?:are|are still) $NUM green bottles standing on the wall', (ctx, number_of_bottles) => {
    assert.equal(ctx.state.wall.bottles, number_of_bottles);
  });
