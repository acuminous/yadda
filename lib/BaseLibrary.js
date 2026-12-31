const Dictionary = require('./Dictionary');
const $ = require('./Array');

const MODES = [undefined, 'sync', 'async', 'promise'];

// Understands how to index macros. Subclasses override `create_macro` to
// choose which macro type is created.
const BaseLibrary = function (dictionary = new Dictionary()) {
  const macros = $();

  this.define = function (signatures, fn, options, unexpected) {
    $(signatures).each((signature) => {
      if (unexpected || !is_valid(options)) throw new Error(`Step [${signature}] was defined with a context, which is no longer supported. The third argument must be the options, e.g. define(signature, fn, { mode: 'async' })`);
      define_macro(signature, fn, options);
    });
    return this;
  };

  const define_macro = (signature, fn, options) => {
    if (this.get_macro(signature)) throw new Error(`Duplicate macro: [${signature}]`);
    macros.push(this.create_macro(signature, dictionary.expand(signature), fn, options ?? {}));
  };

  const is_valid = (options) => Object.keys(options ?? {}).every((name) => name === 'mode') && MODES.includes(options?.mode);

  this.get_macro = (signature) => macros.find((other_macro) => other_macro.is_identified_by(signature));

  this.find_compatible_macros = (step) => macros.find_all((macro) => macro.can_interpret(step));
};

module.exports = BaseLibrary;
