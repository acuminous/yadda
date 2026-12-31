# Migrating to 4.0

This guide lists the breaking changes from 3.x and how to update your code. If you are upgrading from 2.x, follow [Migrating to 3.0](migrating-to-3.md) first.

## Steps share the context

In 3.x each step received its own copy of the context, so `ctx.wall = new Wall()` was lost when the step finished, and state had to be kept on a nested object. In 4.0 every step receives the object you passed to `run`.

**Who is affected:** anyone who passes the same context to more than one scenario. Values assigned by one scenario will now be seen by the next.

**What to do:** create a new context for each scenario:

```js
scenarios(feature, (scenario) => {
  const ctx = {};
  steps(scenario, (step, done) => yadda.run(step, ctx, done));
});
```

The nested object suggested by the 3.x documentation still works, because the steps share `state`. However, this creates a new context for every step, so anything assigned directly to `ctx` will still be lost:

```js
steps(scenario, (step, done) => yadda.run(step, { state }, done));
```

Switch to a single `ctx`, as above, and replace `ctx.state.wall` with `ctx.wall` when convenient. If you listen for [events](events.md), `event.data.ctx` is also now the shared context, rather than a copy.

Yadda adds properties to the context, so it must not be frozen.

## `ctx.step` is an object

`ctx.step` was the text of the current step, unless you had set it yourself. It is now an object describing the current step, and Yadda always sets it.

**Who is affected:** anyone who uses `ctx.step` (or `this.step`) as text, or keeps something of their own there.

**What to do:** use `ctx.step.name` for the text, and rename any `step` property of your own. If you were adding the plugin's step to the context so that you could call `ctx.step.skip()`, you no longer need to.

If a step runs other steps by calling `yadda.run(steps, ctx, next)`, those steps have a `name`, but no `skip`.

## Library affinity is limited to the scenario

When steps from different libraries match equally well, Yadda prefers the library used by the previous step. In 3.x the previous step could belong to another scenario, so a scenario could pass as part of a suite, but fail when run on its own. In 4.0 only steps from the same scenario count.

**Who is affected:** anyone using several libraries with equally good matches for the same step, who either relied on an earlier scenario to choose between them, runs a scenario a step at a time without passing the same context to each step, or runs steps from within another step using a different context. Yadda will report the step as ambiguous.

**What to do:** pass the same context to every step in the scenario, [as above](#steps-share-the-context), including any steps run by another step. If the first step of a scenario is ambiguous, make the signatures more specific, or only pass the libraries the feature needs to `createInstance`.

You can also turn affinity off, using `createInstance(libraries, {}, { affinity: 'none' })`. See [Library Affinity](step-libraries.md#library-affinity).

## Asynchronous steps require a callback

In 3.x, if you called `run` without a callback, Yadda did not wait for asynchronous steps. Later steps could run too soon, and failures could be missed or reported confusingly. In 4.0 Yadda throws an error naming the step, e.g.

```
Step [slow] returns a promise, but run() was called without a callback. Pass a callback to wait for asynchronous steps, e.g. yadda.run(steps, context, callback)
```

**Who is affected:** anyone who calls `run` without a callback, and has a step that returns a promise, uses an asynchronous converter, or declares one more parameter than it needs. Yadda assumes the extra parameter is a callback, even if the step does not use it:

```js
library.define('an unused parameter', (ctx, unused) => {});
library.define('an optional callback', (ctx, next) => { if (next) next(); });
```

**What to do:** if the step is asynchronous, pass a callback to `run`. With a plugin, this also means declaring `done`:

```js
steps(scenario, (step, done) => yadda.run(step, ctx, done));
```

If the step is synchronous, remove the extra parameter, or define the step with `{ mode: 'sync' }`.

## The macro context has been removed

`define`, `given`, `when` and `then` accepted a context as their third argument, which was only visible to that step. The options have taken its place.

**Who is affected:** anyone who passes a context as the third argument, or options as the fourth. If there is a fourth argument, Yadda will throw an error naming the step. A context on its own is ignored without an error, so search your step libraries before upgrading.

**What to do:** if you passed an empty context in order to set the mode, remove it:

```js
// 3.x
library.define('a step', fn, {}, { mode: 'async' });

// 4.0
library.define('a step', fn, { mode: 'async' });
```

If the context held values, use a variable, or a function that creates the step:

```js
// 3.x
library.given('$n green bottles', addBottles, { colour: 'green' });

// 4.0
const addBottles = (colour) => (ctx, n) => ctx.wall.add(n, colour);
library.given('$n green bottles', addBottles('green'));
```

## Multiline steps must end with the same style of dashed line

Tables within steps can now have [rows that span several lines](feature-files.md#multiline-table-rows), separated by dashed lines containing column separators, e.g. `----|----`. As a result, a multiline step that starts with a plain dashed line must also end with one.

**Who is affected:** anyone with a `.feature` file containing a multiline step that starts with a plain dashed line, but ends with one containing column separators:

```
Given some people
-------------
name   | age
Joe    | 23
-------|-----
Then Joe should be younger than John
```

In 3.x the second dashed line ended the step. In 4.0 it is part of the table, and so is every step after it, up to the next plain dashed line or the end of the scenario. Those steps will not run, and Yadda may not report an error, so check your feature files before upgrading.

**What to do:** end the step with a plain dashed line:

```
Given some people
-------------
name   | age
Joe    | 23
-------------
Then Joe should be younger than John
```

Multiline steps that start and end with the same style of dashed line are unaffected, as are example tables and markdown feature files.
