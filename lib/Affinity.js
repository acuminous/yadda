const fn = require('./fn');

const FACTORIES = new Map([
  ['scenario', ScenarioAffinity],
  ['none', NoAffinity],
]);

// Understands which macro was last used by a scenario, as identified by its context
module.exports = {
  create: (name = 'scenario') => {
    if (!FACTORIES.has(name)) throw new Error(`Unknown affinity [${name}]. Use one of [${[...FACTORIES.keys()].join(', ')}]`);
    return FACTORIES.get(name)();
  },
};

function ScenarioAffinity() {
  const macros = new WeakMap();
  return {
    recall: (context) => macros.get(context),
    remember: (context, macro) => macros.set(context, macro),
  };
}

function NoAffinity() {
  return { recall: fn.noop, remember: fn.noop };
}
