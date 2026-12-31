# Plugins

Yadda ships plugins that wire feature files into a test runner, so scenarios and steps appear as native tests. Plugins live under `Yadda.plugins`:

- `Yadda.plugins.nodetest` — Node.js's built-in [node:test](https://nodejs.org/api/test.html) runner
- `Yadda.plugins.mocha` — [Mocha](https://mochajs.org/)
- `Yadda.plugins.jasmine` — [Jasmine](https://jasmine.github.io/) (an alias of the mocha plugin)

Each comes in two levels:

- **StepLevelPlugin** — every step becomes its own test, giving fine-grained output. This is the usual choice.
- **ScenarioLevelPlugin** — each scenario becomes a single test.

## node:test

The node:test plugin's `init()` **returns** the helper functions, so you destructure them rather than relying on globals:

```js
import Yadda from 'yadda';
import library from './test/steps/bottles-library.js';

const { plugins: { nodetest }, FeatureFileSearch, createInstance } = Yadda;
const { featureFile, scenarios, steps } = nodetest.StepLevelPlugin.init();

new FeatureFileSearch('./test/features').each((file) => {
  featureFile(file, (feature) => {
    const yadda = createInstance(library);

    scenarios(feature, (scenario) => {
      const state = {};
      steps(scenario, (step, done) => {
        yadda.run(step, { state }, done);
      });
    });
  });
});
```

Run it with `node --test`.

Yadda gives each step a fresh copy of the context, so state shared between steps lives on a nested object (`state`) rather than a top-level key. See [Managing State](managing-state.md#a-gotcha-fresh-context-per-step).

### Locating failures

Pass the scenario to `steps`, as above, and a failing step reports where it came from at the top of its stack trace:

```
Error: Scenario cannot be interpreted
When 1 green botle falls <-- Undefined Step
    at test/features/bottles.feature:14
    at Interpreter.validate (...)
```

The location is also available to your callback as `step.source`, e.g. `{ file: 'test/features/bottles.feature', line: 14 }`. This works the same way for every step-level plugin.

You can still pass the array of steps, i.e. `steps(scenario.steps, ...)`, but it does not include their locations.

### Skipping steps at runtime

node:test's `t.skip()` marks a test skipped without throwing, so on its own it would not stop the rest of a scenario. The step-level plugin passes each step to your callback as a runnable exposing a `skip()` that both skips and aborts the remaining steps. With a `ContextParamLibrary`, thread the step through the context so arrow-function steps can reach it:

```js
steps(scenario, (step, done) => {
  yadda.run(step, { state, step }, done);
});
```

```js
.given('the supplier is unavailable', (ctx) => {
  ctx.step.skip();
});
```

## Mocha and Jasmine

The mocha/jasmine plugin's `init()` installs its helpers as **globals** (`featureFile`, `scenarios`, `steps`, `rule`, `rules`, …):

```js
import Yadda from 'yadda';
import library from './test/steps/bottles-library.js';

const { plugins: { mocha }, FeatureFileSearch, createInstance } = Yadda;
mocha.StepLevelPlugin.init();

new FeatureFileSearch('./test/features').each((file) => {
  featureFile(file, (feature) => {
    const yadda = createInstance(library);

    scenarios(feature, (scenario) => {
      const state = {};
      steps(scenario, (step, done) => {
        yadda.run(step, { state }, done);
      });
    });
  });
});
```

Pass `{ container }` to `init()` if you'd rather the helpers were attached to an object other than `global`.

## Rules

Every plugin also exposes `rule`/`rules` helpers so [feature-file rules](feature-files.md#rules) nest as their own group. Pass the feature to both `scenarios` and `rules`:

```js
import Yadda from 'yadda';
import library from './test/steps/bottles-library.js';

const { plugins: { nodetest }, FeatureFileSearch, createInstance } = Yadda;
const { featureFile, scenarios, steps, rules } = nodetest.StepLevelPlugin.init();

new FeatureFileSearch('./test/features').each((file) => {
  featureFile(file, (feature) => {
    const yadda = createInstance(library);

    scenarios(feature, (scenario) => {
      const state = {};
      steps(scenario, (step, done) => yadda.run(step, { state }, done));
    });

    rules(feature, (rule) => {
      scenarios(rule, (scenario) => {
        const state = {};
        steps(scenario, (step, done) => yadda.run(step, { state }, done));
      });
    });
  });
});
```

`scenarios(feature, ...)` only runs the feature's top-level scenarios, not those inside its rules. If a feature has rules and you do not call `rules`, the plugin throws an error rather than silently leaving them out. To leave them out deliberately, pass the array instead, i.e. `scenarios(feature.scenarios, ...)`.

See the runnable [examples](../examples) for node:test, Mocha, Jasmine, Puppeteer and Playwright setups.
