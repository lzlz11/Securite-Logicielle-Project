const { setWorldConstructor, BeforeAll, AfterAll, Before } = require('@cucumber/cucumber');
const { startShop } = require('../../test/helpers/server');
const { Client } = require('../../test/helpers/client');

let shop;

BeforeAll(async () => { shop = await startShop(); });
AfterAll(() => shop.close());

// Every scenario gets a new browser-like session.
class ShopWorld {
  constructor() {
    this.page = null; // last HTTP response
  }

  get shop() { return shop; }
}

setWorldConstructor(ShopWorld);
Before(function () { this.client = new Client(shop.url); });
