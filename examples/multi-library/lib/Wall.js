class Wall {
  constructor(items) {
    this.items = items;
  }

  fall(n) {
    this.items -= n;
  }
}

module.exports = Wall;
