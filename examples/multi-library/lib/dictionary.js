const Yadda = require('yadda');

module.exports = new Yadda.Dictionary().define('NUM', /(\d+)/, Yadda.converters.integer);
