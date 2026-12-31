module.exports = function () {
  let tally = 0;

  this.count = () => {
    tally++;
  };

  this.total = () => tally;
};
