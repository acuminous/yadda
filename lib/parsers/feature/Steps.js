const $ = require('../../Array');
const StringUtils = require('../../StringUtils');
const fn = require('../../fn');

// Understands a sequence of steps, each of which may span multiple lines
module.exports = function Steps(handlers, terminators) {
  const steps = [];
  const lines = [];
  let blanks = [];
  let indentation = 0;

  function capture_step(event, text, line_number) {
    handlers.register('dash', enable_multiline_step);
    steps.push(StringUtils.trim(text));
    lines.push(line_number);
  }

  function enable_multiline_step(event, text, line_number) {
    handlers.unregister('dash');
    $(Object.keys(terminators)).each((terminator) => handlers.unregister(terminator));
    handlers.register('text', start_multiline_step);
    handlers.register('blank', stash_blanks);
    indentation = StringUtils.indentation(text);
  }

  function start_multiline_step(event, text, line_number) {
    handlers.register('dash', disable_multiline_step);
    handlers.register('text', continue_multiline_step);
    register_terminators();
    append_to_step(text);
  }

  function continue_multiline_step(event, text, line_number) {
    unstash_blanks();
    append_to_step(text);
  }

  function disable_multiline_step(event, text, line_number) {
    handlers.unregister('dash');
    expect_steps();
    unstash_blanks();
  }

  function stash_blanks(event, text, line_number) {
    blanks.push(text);
  }

  function unstash_blanks() {
    if (!blanks.length) return;
    append_to_step(blanks.join('\n'));
    blanks = [];
  }

  function append_to_step(text) {
    if (StringUtils.isNotBlank(text) && StringUtils.indentation(text) < indentation) throw new Error('Indentation error');
    steps[steps.length - 1] = `${steps[steps.length - 1]}\n${StringUtils.rtrim(text.substr(indentation))}`;
  }

  function expect_steps() {
    handlers.register('text', capture_step);
    handlers.register('blank', fn.noop);
  }

  function register_terminators() {
    $(Object.keys(terminators)).each((terminator) => handlers.register(terminator, terminators[terminator]));
  }

  this.is_empty = () => steps.length === 0;

  this.export = () => ({ steps: steps, step_lines: lines });

  expect_steps();
  register_terminators();
};
