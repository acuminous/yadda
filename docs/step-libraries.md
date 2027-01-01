# Step Libraries

Step libraries map step text to executable functions. Yadda supports synchronous, asynchronous (callback) and promise-based steps.

```js
import Yadda from 'yadda';

const { ContextParamLibrary } = Yadda;

new ContextParamLibrary()
  .define('A synchronous step', (ctx) => {
    // Code goes here
  })
  .define('An asynchronous step', (ctx, next) => {
    // Code goes here
    next();
  });
```

## Choosing a Library Type

Yadda ships two step-library flavours. They behave identically except for how the scenario context reaches your steps.

### ContextParamLibrary (recommended)

A `ContextParamLibrary` passes the scenario context as the **first argument** to every step. Because nothing is bound to `this`, steps can be plain arrow functions.

```js
import Yadda from 'yadda';

const { ContextParamLibrary, localisation: { English } } = Yadda;

const library = English.localise(new ContextParamLibrary())
  .given('a user called $name', (ctx, name) => {
    ctx.users[name] = new User(name);
  });
```

### ContextBoundLibrary

A `ContextBoundLibrary` binds the scenario context to `this`. Steps must therefore be `function` expressions, not arrow functions.

```js
import Yadda from 'yadda';

const { ContextBoundLibrary, localisation: { English } } = Yadda;

const library = English.localise(new ContextBoundLibrary())
  .given('a user called $name', function (name) {
    this.users[name] = new User(name);
  });
```

> `Yadda.Library` is a deprecated alias for `ContextBoundLibrary`, retained for backwards compatibility. New code should prefer `ContextParamLibrary`. See [Managing State](managing-state.md) for how the context is populated.

## Given / When / Then

You can write whatever steps you like, but because "Given", "When" and "Then" are so common, Yadda provides localised shorthand methods. Wrap a library with a [localisation](localisation.md) to get them:

```js
import Yadda from 'yadda';

const { ContextParamLibrary, localisation: { English } } = Yadda;

English.localise(new ContextParamLibrary())
  .given('some precondition', (ctx) => {})
  .when('I do something', (ctx) => {})
  .then('expect some result', (ctx) => {});
```

Under the hood these are all just `define` with a localised keyword prefixed onto the signature. Several [languages](localisation.md) are supported.

## Regular Expressions

Use regular expressions for fuzzy matching:

```js
import Yadda from 'yadda';

const { ContextParamLibrary } = Yadda;

new ContextParamLibrary().define('[Ss]etup a new user', (ctx) => {});
```

Use actual `RegExp` objects to avoid escaping backslashes:

```js
import Yadda from 'yadda';

const { ContextParamLibrary } = Yadda;

new ContextParamLibrary().define(/[Ss]etup a new user/, (ctx) => {});
```

## Parameterised Steps

Use matching groups to extract parameters from the step text:

```js
import Yadda from 'yadda';

const { ContextParamLibrary, localisation: { English } } = Yadda;

English.localise(new ContextParamLibrary())
  .given('a user called (\\w+)', (ctx, name) => {});
```

Or use dictionary _terms_ to make steps friendlier (see [Dictionaries](dictionaries.md)):

```js
import Yadda from 'yadda';

const { ContextParamLibrary, localisation: { English } } = Yadda;

English.localise(new ContextParamLibrary())
  .given('a user called $name', (ctx, name) => {});
```

An undefined term such as `$name` matches any text. [Define it](dictionaries.md) if you need something more specific.

## Exact Matching

Signatures are deliberately loose. A step may continue after the end of the signature, so `a user called bob` also matches "Given a user called bob and some trailing text". When several signatures match a step, Yadda picks the closest.

If trailing text would be a mistake, end the signature with `$`:

```js
import Yadda from 'yadda';

const { ContextParamLibrary, localisation: { English } } = Yadda;

English.localise(new ContextParamLibrary())
  .given('a user called bob$', (ctx) => {});
```

- An [undefined term](dictionaries.md#undefined-terms) at the end of a signature still matches any trailing text. Define the term to restrict it.
- Signatures are regular expressions, so escape special characters to match them literally, e.g. `'the price is 5\\.00$'`.
- Steps defined with `given`, `when` and `then` must match from the start. Those added with `define` can match part way through a step, unless the signature starts with `^`.

## Multiline Steps

```
Scenario: Some title

  Given some csv
  --------------
  First Name,Last Name,Age
  Joe,Bloggs,23
  John,Smith,41
  --------------
```

```js
import Yadda from 'yadda';

const { Dictionary, ContextParamLibrary, localisation: { English } } = Yadda;

const dictionary = new Dictionary().define('csv', /([\s\S]*)/, csvConverter);

English.localise(new ContextParamLibrary(dictionary))
  .given('some csv\n$csv', (ctx, csv) => {});
```

Multiline content is appended to the preceding single-line step, and is best paired with a dictionary definition and an optional converter. See [Feature Files](feature-files.md#multiline-steps) for the syntax rules.

## Step Aliases

```
Given Bob has 1 book
And Alice has 2 books
```

```js
import Yadda from 'yadda';

const { ContextParamLibrary, localisation: { English } } = Yadda;

English.localise(new ContextParamLibrary())
  .given(['$name has $num book', '$name has $num books'], (ctx, name, count) => {});
```

Use aliases when you want to map several phrasings to the same function without writing a complicated regular expression.

## Pending Steps

```js
import Yadda from 'yadda';

const { ContextParamLibrary } = Yadda;

new ContextParamLibrary().define('Some step');
```

Steps defined without a function are skipped.

## Synchronous, Asynchronous or Promise-Based

Yadda decides whether a step is synchronous or asynchronous by comparing the number of arguments the step function declares against the number of parameters the step captures.

- If they **match**, the step is synchronous.
- If the function declares **one more** argument than the step captures, that extra argument is a callback and the step is asynchronous.
- If the function returns a _thenable_, Yadda treats it as a promise and awaits it.

(With a `ContextParamLibrary`, remember that the leading `ctx` argument counts too. Parameters with default values, and those that follow them, are not counted, nor are rest parameters. If you use these, [specify the mode](#variadic-steps).)

If any of the steps or their [converters](dictionaries.md#converters) are asynchronous, you must pass a callback to `run`, so that Yadda can tell you when the scenario has finished:

```js
yadda.run(steps, ctx, (err) => {
  // The scenario has finished
});
```

Without a callback, Yadda throws an error naming the asynchronous step. If the step is really synchronous, but declares an extra parameter, remove the parameter or set the mode to `'sync'`.

### Synchronous

```js
.given('a user called $name', (ctx, name) => {
  // Code goes here
});
```

### Asynchronous (callback)

```js
.given('a user called $name', (ctx, name, next) => {
  // Code goes here
  next();
});
```

### Promise-based

```js
.given('a user called $name', (ctx, name) => {
  return new Promise((resolve, reject) => {
    // Code goes here
  });
});
```

### Variadic Steps

Occasionally you may want a variadic step, in which case Yadda cannot count arguments to determine the mode. Specify it explicitly via the options parameter:

```js
.given('a user called $name', function () {
  // Code goes here
  arguments[arguments.length - 1]();
}, { mode: 'async' });
```

## Dynamic Library Selection

Yadda can run a scenario against several libraries at once, and it will pick the best-matching step from whichever library provides it. This lets the same phrase mean different things in different contexts without conflicting.

```js
import Yadda from 'yadda';

const { createInstance } = Yadda;

const yadda = createInstance([bottleSteps, vaseSteps, commonSteps]);
```

When more than one library can interpret a step, Yadda scores the candidates and picks the closest match — dramatically reducing step conflicts on large suites. See the [multi-library example](../examples/multi-library).

### Library Affinity

If steps from different libraries match equally well, Yadda prefers the library used by the previous step of the scenario. The first step of a scenario has no previous step, so Yadda reports it as ambiguous.

Yadda recognises a scenario by its context, so when running a scenario a step at a time, pass the same context to each step, and a new one for each scenario. If you create a new context for every step, Yadda treats each step as the first of a scenario, so affinity has no effect and equally good matches are reported as ambiguous. See [Managing State](managing-state.md#one-context-per-scenario).

If you would rather equally good matches were always reported as ambiguous, turn affinity off:

```js
const yadda = createInstance([bottleSteps, vaseSteps, commonSteps], {}, { affinity: 'none' });
```
