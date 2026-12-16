const express = require('express');
const { authenticateRequest } = require('../modules/users/auth.middleware');
const {
  addToCollection,
  getCollection,
  deleteCardCollection,
  removeOneCardCollection,
  updateCollectionPrices,
} = require('../modules/collections');

const router = express.Router();

router.use(authenticateRequest);

router.get('/', getCollection);
router.post('/', addToCollection);
router.post('/update-prices', updateCollectionPrices);
router.patch('/:cardId/decrement', removeOneCardCollection);
router.delete('/:cardId', deleteCardCollection);

module.exports = router;