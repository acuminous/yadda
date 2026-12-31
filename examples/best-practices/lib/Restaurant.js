// The application under test. It knows nothing about Yadda.
const LEGAL_DRINKING_AGE = 18;

class Restaurant {
  constructor(cellar) {
    this.cellar = new Map(Object.entries(cellar));
    this.alternatives = new Map();
  }

  stock(wine, bottles) {
    this.cellar.set(wine, bottles);
  }

  recommend(alternative, wine) {
    this.alternatives.set(wine, alternative);
  }

  getWineList() {
    return [...this.cellar.keys()].filter((wine) => this.isAvailable(wine));
  }

  isAvailable(wine) {
    return this.cellar.get(wine) > 0;
  }

  order(customer, wine, quantity) {
    if (customer.age < LEGAL_DRINKING_AGE) return { status: 'refused', minimumAge: LEGAL_DRINKING_AGE };
    if (!this.isAvailable(wine)) return { status: 'unavailable', alternative: this.findAlternative(wine) };

    const remaining = this.cellar.get(wine);
    if (remaining < quantity) return { status: 'insufficient', remaining };

    this.stock(wine, remaining - quantity);
    return { status: 'served', wine, quantity };
  }

  findAlternative(wine) {
    const alternative = this.alternatives.get(wine);
    return this.isAvailable(alternative) ? alternative : undefined;
  }
}

module.exports = Restaurant;
