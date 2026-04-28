const Wallet = require('../models/Wallet');

const getWallets = async (req, res) => {
    try {
        const wallets = await Wallet.find();

        //calculate total balance
        const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0 );

        res.status(200).json({
            success: true,
            data: {
                wallets,
                totalBalance,
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
const createWallet = async (req, res) => {
    try {   
        const wallet = new Wallet(req.body);
        const saved = await wallet.save();
        res.status(201).json({
            success: true,
            data: saved,
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

const deleteWallet = async (req, res) => {
    try {
        await Wallet.findByIdAndDelete(req.params.id);
        res.json( { message: "Wallet deleted" })
    } catch(error) {
        res.status(500).json({ message: err.message })
    }
}

const getWallet = async (req, res) => {
    try {
        const wallet = await Wallet.findById(req.params.id);
        if (!wallet) {
            return res.status(404).json({
                success: false,
                message: 'Wallet not found'
            });
        }
        res.status(200).json({
            success: true,
            data: { wallet }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateWallet = async (req, res) => {
    try {
        const updated = await Wallet.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        if (!updated) return res.status(404).json({ message: "Wallet not found" })
        res.json(updated)
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
};

module.exports = {
    getWallets, 
    getWallet, 
    createWallet, 
    updateWallet, 
    deleteWallet
};