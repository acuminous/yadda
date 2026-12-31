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

  printStatus() {
    console.log('There are %s bottles on the wall', this.bottles);
  }
}

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('$NUM green bottles are standing on the wall', (ctx, number_of_bottles) => {
    ctx.state.wall = new Wall(number_of_bottles);
    ctx.state.wall.printStatus();
  })

  .when('$NUM green bottle accidentally falls', (ctx, number_of_falling_bottles) => {
    ctx.state.wall.fall(number_of_falling_bottles);
    console.log('%s bottle falls', number_of_falling_bottles);
  })

  .then('there are $NUM green bottles standing on the wall', (ctx, number_of_bottles) => {
    assert.equal(ctx.state.wall.bottles, number_of_bottles);
    ctx.state.wall.printStatus();
  });
