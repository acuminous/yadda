const Yadda = require('yadda');
const Restaurant = require('../lib/Restaurant');
const extensiveWineList = require('../fixtures/extensive-wine-list');
const dictionary = require('./dictionary');

const { English } = Yadda.localisation;

// Steps describing what the restaurant has to offer
module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('an extensive wine list', (ctx) => {
    ctx.state.restaurant = new Restaurant(extensiveWineList);
  })

  .given('there (?:is|are) $quantity bottles? of the $wine left', (ctx, quantity, wine) => {
    ctx.state.restaurant.stock(wine, quantity);
  })

  .given('the $wine has (?:also )?sold out', (ctx, wine) => {
    ctx.state.restaurant.stock(wine, 0);
    ctx.state.soldOutWine ??= wine;
  })

  // The wine being replaced is the one the scenario has just said is sold out
  .given('the $wine is the closest alternative', (ctx, wine) => {
    ctx.state.restaurant.recommend(wine, ctx.state.soldOutWine);
  });
