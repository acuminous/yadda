const assert = require('node:assert');
const Yadda = require('yadda');

const { English } = Yadda.localisation;
const { converters } = Yadda;

const dictionary = new Yadda.Dictionary()
  .define('total', /(\d+)/, converters.integer)
  .define('list', /([^\u0000]*)/, converters.list)
  .define('table', /([^\u0000]*)/, converters.table);

const sum = (numbers) => numbers.reduce((total, number) => total + Number(number), 0);
const countWords = (text) => text.trim().split(/\s+/).length;

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('a list of integers\n$list', (ctx, list) => {
    ctx.state.total = sum(list);
  })

  .then('the total should be $total', (ctx, expected) => {
    assert.equal(ctx.state.total, expected);
  })

  .given('a table of data\n$table', (ctx, table) => {
    ctx.state.totals = {
      left: sum(table.map((row) => row.left)),
      right: sum(table.map((row) => row.right)),
    };
  })

  .then('the $column total should be $total', (ctx, column, expected) => {
    assert.equal(ctx.state.totals[column], expected);
  })

  .given('some Shakespeare\n$table', (ctx, table) => {
    ctx.state.extracts = table;
  })

  .then('the $play extract should have $total words', (ctx, play, expected) => {
    assert.equal(sum(ctx.state.extracts.map((row) => countWords(row[play]))), expected);
  });
