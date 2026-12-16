const {
  addCardToCollection,
  listUserCollection,
  deleteCardFromCollection,
  removeOneCardFromCollection,
} = require('./collections.service');
const { updateCardPricesFromLiga } = require('../cards/cards.service');

let priceUpdateRunning = false;

async function addToCollection(req, res) {
  try {
    const result = await addCardToCollection(req.authenticatedUser.id, req.body || {});

    return res.status(201).json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({ error: error.message });
  }
}

async function getCollection(req, res) {
  try {
    const result = await listUserCollection(req.authenticatedUser.id, req.query || {});

    return res.json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({ error: error.message });
  }
}

async function deleteCardCollection(req, res) {
  try {
    const result = await deleteCardFromCollection(req.authenticatedUser.id, req.params.cardId);

    return res.json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({ error: error.message });
  }
}

async function removeOneCardCollection(req, res) {
  try {
    const result = await removeOneCardFromCollection(req.authenticatedUser.id, req.params.cardId);

    return res.json(result);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({ error: error.message });
  }
}

async function updateCollectionPrices(req, res) {
  if (priceUpdateRunning) {
    return res.status(409).json({ error: 'A atualização de preços já está em andamento.' });
  }

  priceUpdateRunning = true;

  try {
    const result = await updateCardPricesFromLiga();
    return res.json({ message: 'Atualização de preços concluída.', ...result });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({ error: error.message });
  } finally {
    priceUpdateRunning = false;
  }
}

module.exports = {
  addToCollection,
  getCollection,
  deleteCardCollection,
  removeOneCardCollection,
  updateCollectionPrices,
};