const Yadda = require('yadda');

const ONE_DAY_IN_MILLIS = 24 * 60 * 60 * 1000;
const NUMBERS = { one: 1, two: 2, three: 3 };

const dictionary = new Yadda.Dictionary().define('number', /(one|two|three)/, (word, cb) => cb(null, NUMBERS[word]));

module.exports = new Yadda.ContextBoundLibrary(dictionary)

  .define('He was admitted to the $speciality ward with $complaint $number days ago.', function (speciality, complaint, daysAgo) {
    const { patient, hospital } = this.ctx;
    patient.speciality = speciality;
    patient.complaint = complaint;
    hospital.getWard(speciality).admit(patient, Date.now() - ONE_DAY_IN_MILLIS * daysAgo);
  });
