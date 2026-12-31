const assert = require('node:assert');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

const discounts = { HALFOFF: 0.5, TENOFF: 0.9, NONE: 1 };

const dictionary = new Yadda.Dictionary()
  .define('word', /"([^"]+)"/)
  .define('amount', /([\d.]+)/)
  .define('blob', /([^\u0000]*)/);

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))
  .given('I am logged in as $word', (ctx, username) => {
    ctx.user = username;
  })
  .given('my cart is empty', (ctx) => {
    ctx.catalogue = {};
    ctx.cartTotal = 0;
  })
  .given('the catalogue contains $word priced at $amount', (ctx, product, price) => {
    ctx.catalogue[product] = parseFloat(price);
    ctx.lastPrice = parseFloat(price);
  })
  .given('the following catalogue is imported:\n$blob', (ctx, table) => {
    const [, ...rows] = table.split('\n');
    rows.forEach((row) => {
      const [product, price] = row.split('|').map((cell) => cell.trim());
      ctx.catalogue[product] = parseFloat(price);
      ctx.lastPrice = parseFloat(price);
    });
  })
  .given('the following markup:\n$blob', (ctx, html) => {
    ctx.markup = html;
  })
  .given('the following product is imported:\n$blob', (ctx, json) => {
    const product = JSON.parse(json);
    ctx.catalogue[product.name] = product.price;
  })
  .given('a note that says $word', (ctx, text) => {
    ctx.note = text;
  })
  .when('I add $word to my cart', (ctx, product) => {
    ctx.cartTotal += ctx.catalogue[product];
  })
  .when('I apply the discount code $word', (ctx, code) => {
    ctx.cartTotal = ctx.lastPrice * discounts[code];
  })
  .then('my cart total should be $amount', (ctx, expected) => {
    assert.equal(ctx.cartTotal.toFixed(2), parseFloat(expected).toFixed(2));
  })
  .then('the catalogue should contain $word', (ctx, product) => {
    assert.ok(Object.prototype.hasOwnProperty.call(ctx.catalogue, product), `expected catalogue to contain ${product}`);
  })
  .then('the note should read $word', (ctx, expected) => {
    assert.equal(ctx.note, expected);
  })
  .then('the stored markup should contain a literal entity', (ctx) => {
    assert.ok(ctx.markup.includes('&lt;'), 'expected the doc-string to preserve &lt; verbatim');
  });
