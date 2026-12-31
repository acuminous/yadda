# Managing State

It's common to set up data in one step and refer to it in a later one. Use Yadda's scenario context for this. Avoid keeping state in a variable alongside the library: it is shared by every scenario, so one scenario can affect the next, and steps in other libraries cannot reach it.

## The Scenario Context

You supply a context object when you run a scenario. Yadda makes it available to every step.

### With a ContextParamLibrary (recommended)

The context arrives as the **first argument** to each step, so steps can be arrow functions:

```js
import Yadda from 'yadda';

const { ContextParamLibrary, createInstance, localisation: { English } } = Yadda;

const library = English.localise(new ContextParamLibrary())
  .given('a user called $name', (ctx, name) => {
    ctx.users[name] = new User(name);
  })
  .when('$name logs in', (ctx, name) => {
    ctx.users[name].login();
  });

createInstance(library).run(steps, { users: {} });
```

### With a ContextBoundLibrary

The context is bound to `this`, so steps must be `function` expressions:

```js
import Yadda from 'yadda';

const { ContextBoundLibrary, createInstance, localisation: { English } } = Yadda;

const library = English.localise(new ContextBoundLibrary())
  .given('a user called $name', function (name) {
    this.users[name] = new User(name);
  })
  .when('$name logs in', function (name) {
    this.users[name].login();
  });

createInstance(library).run(steps, { users: {} });
```

## One Context Per Scenario

Every step receives the same object you passed to `run`, so anything one step assigns is available to those that follow. Create a new context for each scenario, otherwise one scenario will affect the next:

```js
scenarios(feature, (scenario) => {
  const ctx = {}; // shared by the steps of this scenario
  steps(scenario, (step, done) => {
    yadda.run(step, ctx, done);
  });
});
```

```js
library
  .given('$n green bottles', (ctx, n) => {
    ctx.wall = new Wall(n);
  })
  .when('$n falls', (ctx, n) => {
    ctx.wall.fall(n);
  });
```

If you omit the context, each call to `run` starts with an empty one. That is fine when you run a whole scenario at once, but not when you run it a step at a time.

## The Interpreter Context

`Yadda.createInstance(libraries, interpreterContext)` accepts an optional _interpreter_ context, for values needed by every scenario. Yadda adds them to the scenario context at the start of each run, unless it already has a property with the same name:

```js
import Yadda from 'yadda';

const { createInstance } = Yadda;

const yadda = createInstance(library, { config: globalConfig });

yadda.run(scenario.steps, { users: {} }, done);
// Steps see { config: globalConfig, users: {} }
```

Assigning a new value to `ctx.config` only affects the current scenario. Changing something inside `ctx.config` affects them all, because they share the same object.

## The Current Step

Yadda sets `ctx.step` to an object describing the current step, replacing any existing value. `ctx.step.name` is its text. The step-level [plugins](plugins.md) also provide `ctx.step.source`, and those for node:test and Mocha provide `ctx.step.skip()`.

Yadda adds properties to your context, so it must not be frozen.

If a step runs other steps using the same context, `ctx.step` will describe the last of them afterwards.

See the [context-param](../examples/context-param) and [context-bound](../examples/context-bound) examples for complete, runnable versions.
