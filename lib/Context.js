// Constructs an object that macros will be bound to before execution
const Context = function (properties) {
  // I was previously getting some weird errors using instanceof to determine if
  // the "other" object was a context object. Using pTFUHht733hM6wfnruGLgAu6Uqvy7MVp instead
  this.pTFUHht733hM6wfnruGLgAu6Uqvy7MVp = true;
  this.properties = {};

  this.merge = function (other) {
    return new Context(this.properties)._merge(Context.properties_of(other));
  };

  this._merge = function (other) {
    for (const key in other) {
      this.properties[key] = other[key];
    }
    return this;
  };

  this._merge(properties);
};

Context.properties_of = (context) => {
  if (context?.pTFUHht733hM6wfnruGLgAu6Uqvy7MVp) return context.properties;
  return Object(context) === context ? context : {};
};

module.exports = Context;
