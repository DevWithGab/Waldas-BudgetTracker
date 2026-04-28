const express = require("express");
const router = express.Router();
const {
    getWallet,
    getWallets,
    createWallet, 
    updateWallet,
    deleteWallet,
} = require('../controllers/wallet.controller');

router.get('/:id', getWallet);
router.get('/', getWallets);
router.post('/', createWallet);
router.put('/:id', updateWallet);
router.delete('/:id', deleteWallet);

module.exports = router;