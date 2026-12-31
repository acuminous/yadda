const Yadda = require('yadda');
const library = require('./lib/bottles-library');

const steps = ['Given 100 green bottles are standing on the wall', 'when 1 green bottle accidentally falls', 'then there are 99 green bottles standing on the wall'];

Yadda.createInstance(library).run(steps, { state: {} }, (err) => {
  if (err) throw err;
});
