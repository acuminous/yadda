const Dictionary = require('./Dictionary');
const $ = require('./Array');

// Understands how to index macros. Subclasses override `create_macro` to
// choose which macro type is created.
const BaseLibrary = function (dictionary = new Dictionary()) {
  const macros = $();

  this.define = function (signatures, fn, options, unexpected) {
    $(signatures).each((signature) => {
      if (unexpected !== undefined) throw new Error(`Step [${signature}] was defined with four arguments. The context argument has been dropped in Yadda 4.0.0. See the upgrade guide for more details`);
      define_macro(signature, fn, options);
    });
    return this;
  };

  const define_macro = (signature, fn, options) => {
    if (this.get_macro(signature)) throw new Error(`Duplicate macro: [${signature}]`);
    macros.push(this.create_macro(signature, dictionary.expand(signature), fn, options ?? {}));
  };

  this.get_macro = (signature) => macros.find((other_macro) => other_macro.is_identified_by(signature));

  this.find_compatible_macros = (step) => macros.find_all((macro) => macro.can_interpret(step));
};

module.exports = BaseLibrary;
