# Best Practices Example

A small suite that follows the [best practices](../../docs/best-practices.md) throughout. If you are starting a new suite, copy the structure and style of this one.

| File | What it shows |
|---|---|
| `features/ordering-wine.feature` | Business language, concrete examples, rules, a background, and a table for variations |
| `steps/dictionary.js` | A shared domain vocabulary that converts values before they reach a step |
| `steps/cellar-library.js`, `steps/ordering-library.js` | Libraries split by domain, with state kept on the context |
| `fixtures/extensive-wine-list.js` | A large test world behind a meaningful name |
| `lib/Restaurant.js` | The application under test |
| `test.js` | Wiring features, rules, scenarios and steps to `node:test` |

## Running

```
npm install
npm link
cd examples/best-practices
npm install
npm test
```
