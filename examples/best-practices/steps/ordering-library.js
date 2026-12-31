const assert = require('node:assert');
const Yadda = require('yadda');
const dictionary = require('./dictionary');

const { English } = Yadda.localisation;

const ADULT = { age: 40 };

// Steps describing the conversation between the customer and the restaurant
module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('the customer is $age years old', (ctx, age) => {
    ctx.state.customer = { age };
  })

  .when('the customer requests the wine list', (ctx) => {
    ctx.state.wineList = ctx.state.restaurant.getWineList();
  })

  // Aliases let the specification use whichever phrasing reads naturally
  .when(['the customer asks for the $wine', 'they ask for the $wine', 'asks for the $wine'], (ctx, wine) => {
    order(ctx, wine, 1);
  })

  .when('the customer asks for $quantity bottles of the $wine', (ctx, quantity, wine) => {
    order(ctx, wine, quantity);
  })

  .then('they are served $quantity bottles? of the $wine', (ctx, quantity, wine) => {
    assert.deepEqual(ctx.state.response, { status: 'served', wine, quantity });
  })

  .then('it is no longer on the wine list', (ctx) => {
    const { restaurant, requestedWine, wineList } = ctx.state;
    assert(wineList.includes(requestedWine), `${requestedWine} was not on the wine list to begin with`);
    assert(!restaurant.getWineList().includes(requestedWine), `${requestedWine} is still on the wine list`);
  })

  .then('they are told that only $quantity bottles are left', (ctx, quantity) => {
    assert.deepEqual(ctx.state.response, { status: 'insufficient', remaining: quantity });
  })

  .then('they are told that it is unavailable', (ctx) => {
    assert.equal(ctx.state.response.status, 'unavailable');
  })

  .then('offered the $wine', (ctx, wine) => {
    assert.equal(ctx.state.response.alternative, wine);
  })

  .then('are not offered an alternative', (ctx) => {
    assert.equal(ctx.state.response.alternative, undefined);
  })

  .then('they are refused because they are under $age', (ctx, age) => {
    assert.deepEqual(ctx.state.response, { status: 'refused', minimumAge: age });
  });

function order(ctx, wine, quantity) {
  const { restaurant, customer = ADULT } = ctx.state;
  ctx.state.requestedWine = wine;
  ctx.state.response = restaurant.order(customer, wine, quantity);
}
