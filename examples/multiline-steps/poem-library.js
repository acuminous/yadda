const assert = require('node:assert');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

const dictionary = new Yadda.Dictionary().define('NUM', /(\d+)/, Yadda.converters.integer).define('poem', /([^\u0000]*)/);

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .define('Good Times\n$poem', (ctx, poem) => {
    ctx.state.poem = poem;
  })

  .define('Has $NUM verses', (ctx, verses) => {
    assert.equal(ctx.state.poem.split(/\n\n/).length, verses);
  });
