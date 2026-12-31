const Yadda = require('yadda');

const ONE_DAY_IN_MILLIS = 24 * 60 * 60 * 1000;

module.exports = new Yadda.ContextBoundLibrary()

  .define('His condition has improved sufficiently for him to be scheduled for discharge (today|tomorrow) at $time.', function (day, time) {
    const { patient } = this.ctx;
    patient.ward.scheduleDischarge(patient, toTime(day, time));
  })

  .define(['He requires a $requirement', 'He requires a $requirement and some $requirement.'], function (...requirements) {
    this.ctx.patient.discharge.requirements = requirements;
  });

function toTime(day, time) {
  const offset = day === 'today' ? 0 : ONE_DAY_IN_MILLIS;
  return Date.parse(new Date().toString().replace(/\d{2}:\d{2}:\d{2}/, `${time}:00`)) + offset;
}
