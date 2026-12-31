const Yadda = require('yadda');
const dictionary = require('./dictionary');

const { English } = Yadda.localisation;

// Define common steps here
module.exports = English.localise(new Yadda.ContextParamLibrary(dictionary));
