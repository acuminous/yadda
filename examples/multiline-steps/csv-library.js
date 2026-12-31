const assert = require('node:assert');
const parse = require('csv-parse');
const Yadda = require('yadda');

const { English } = Yadda.localisation;

const dictionary = new Yadda.Dictionary().define('csv', /([^\u0000]*)/, csvConverter).define('name', /(\w+)/);

module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary))

  .given('a csv file\n$csv', (ctx, people) => {
    ctx.state.people = people;
  })

  .then('$name is older than $name', (ctx, name1, name2) => {
    assert(findPerson(ctx, name1).Age > findPerson(ctx, name2).Age, `Expected ${name1} to be older than ${name2}`);
  });

function csvConverter(text, cb) {
  parse(text, { cast: true, columns: true }, cb);
}

function findPerson(ctx, name) {
  return ctx.state.people.find((person) => person['First Name'] === name);
}
