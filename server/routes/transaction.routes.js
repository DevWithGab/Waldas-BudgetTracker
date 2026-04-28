const express = require('express');
const router = express.Router();
const {
    getTransactions,
    getTransactionsByWallet,
    getTransaction,
    createTransaction,
    updateTransaction,
    deleteTransaction
} = require('../controllers/transcation.controller');

router.get('/', getTransactions);
router.get('/wallet/:walletId', getTransactionsByWallet);
router.get('/:id', getTransaction);
router.post('/', createTransaction);
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

module.exports = router;
