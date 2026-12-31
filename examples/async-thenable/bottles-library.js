const assert = require('node:assert');
const { setTimeout: delay } = require('node:timers/promises');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

const dictionary = new Yadda.Dictionary().define('NUM', /(\d+)/, Yadda.converters.integer);

class Wall {
  constructor(items = 0) {
    this.items = items;
  }

  fall(n) {
    this.items -= n;
  }
}

// Steps may be async functions, or return a promise
module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('a $NUM foot wall', async (ctx, height) => {
    await delay(100);
    ctx.state.wall = new Wall();
  })

  .given('$NUM green $ITEMS are standing on the wall', async (ctx, number_of_items, item_type) => {
    await delay(100);
    ctx.state.wall.items = number_of_items;
  })

  .when('$NUM green $ITEM accidentally falls', async (ctx, number_of_falling_items, item_type) => {
    await delay(100);
    ctx.state.wall.fall(number_of_falling_items);
  })

  .then('there (?:are|are still) $NUM green $ITEMS standing on the wall', async (ctx, number_of_items, item_type) => {
    assert.equal(ctx.state.wall.items, number_of_items);
  });
