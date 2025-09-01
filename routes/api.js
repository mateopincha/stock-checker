'use strict';
const crypto = require('crypto');

const likesDB = {};

module.exports = function (app) {
  app.route('/api/stock-prices')
    .get(function (req, res) {
      const stock = req.query.stock;
      const like = req.query.like === 'true';
      const ip = req.ip;
      const hashedIP = crypto.createHash('sha256').update(ip).digest('hex');

      function getPrice(symbol) {
        return { stock: symbol.toUpperCase(), price: Math.floor(Math.random() * 1000) };
      }

      function registerLike(symbol, ipHash) {
        if (!likesDB[symbol]) likesDB[symbol] = new Set();
        likesDB[symbol].add(ipHash);
      }

      function getLikes(symbol) {
        return likesDB[symbol] ? likesDB[symbol].size : 0;
      }

      if (!Array.isArray(stock)) {
        const symbol = stock.toUpperCase();
        if (like) registerLike(symbol, hashedIP);
        const data = getPrice(symbol);
        const likes = getLikes(symbol);
        return res.json({ stockData: { ...data, likes } });
      } else {
        const symbol1 = stock[0].toUpperCase();
        const symbol2 = stock[1].toUpperCase();
        if (like) {
          registerLike(symbol1, hashedIP);
          registerLike(symbol2, hashedIP);
        }
        const data1 = getPrice(symbol1);
        const data2 = getPrice(symbol2);
        const likes1 = getLikes(symbol1);
        const likes2 = getLikes(symbol2);
        return res.json({
          stockData: [
            { ...data1, rel_likes: likes1 - likes2 },
            { ...data2, rel_likes: likes2 - likes1 }
          ]
        });
      }
    });
};