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

## The macro context has been removed

`define`, `given`, `when` and `then` accepted a context as their third argument, which was only visible to that step. The options have taken its place.

**Who is affected:** anyone who passes a context as the third argument, or options as the fourth. Yadda will throw an error, naming the step.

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
