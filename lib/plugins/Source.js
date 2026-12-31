const $ = require('../Array');

const FIRST_FRAME_PATTERN = /\n {4}at /;

// Understands where a plugin's steps came from
module.exports = (() => {
  function get_steps(subject) {
    const source = get_source(subject);
    return $(subject?.steps || subject).collect((name, index) => ({ name, source: source && { file: source.file, line: source.steps[index] } }));
  }

  function get_source(subject) {
    if (subject?.source?.steps?.length !== subject?.steps?.length) return;
    return subject?.source;
  }

  function locate_error(err, source) {
    if (!source?.file || typeof err?.stack !== 'string') return err;
    err.stack = insert_frame(err.stack, String(err.message), `\n    at ${source.file}:${source.line}`);
    return err;
  }

  function insert_frame(stack, message, frame) {
    const position = find_first_frame(stack, stack.indexOf(message) + message.length);
    return stack.slice(0, position) + frame + stack.slice(position);
  }

  function find_first_frame(stack, offset) {
    const index = stack.slice(offset).search(FIRST_FRAME_PATTERN);
    return index === -1 ? stack.length : offset + index;
  }

  return { get_steps, locate_error };
})();
