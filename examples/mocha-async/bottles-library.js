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

// These steps signal completion through a callback to demonstrate asynchronous
// steps. Omit `next` when a step is synchronous, or use an async function.
module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('a $NUM foot wall', (ctx, height, next) => {
    ctx.state.wall = new Wall();
    next();
  })

  .given('$NUM green bottles are standing on the wall', (ctx, number_of_bottles, next) => {
    ctx.state.wall.bottles = number_of_bottles;
    next();
  })

  .when('$NUM green bottle accidentally falls', (ctx, number_of_falling_bottles, next) => {
    ctx.state.wall.fall(number_of_falling_bottles);
    next();
  })

  .then('there (?:are|are still) $NUM green bottles standing on the wall', (ctx, number_of_bottles, next) => {
    assert.equal(ctx.state.wall.bottles, number_of_bottles);
    next();
  })

  .then('this test should be skipped', (ctx) => {
    ctx.step.skip();
  });
