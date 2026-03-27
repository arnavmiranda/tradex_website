class ExchangeInterface {
  async submitOrder(order) {
    throw new Error('Not implemented');
  }

  subscribeToFeed(symbol, callback) {
    throw new Error('Not implemented');
  }

  unsubscribeFromFeed(symbol, callback) {
    throw new Error('Not implemented');
  }
}

module.exports = ExchangeInterface;
