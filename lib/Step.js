// Understands the text of a step, and any details that accompany it
module.exports = {
  name_of: name_of,
  to_object: to_object,
};

function name_of(step) {
  if (Array.isArray(step)) return step.map(name_of);
  return is_object(step) ? step.name : step;
}

function to_object(step) {
  return is_object(step) ? step : { name: step };
}

function is_object(step) {
  return step && typeof step === 'object';
}
