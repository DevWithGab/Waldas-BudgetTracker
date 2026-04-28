const Transaction = require('../models/Transcation')
const Wallet = require('../models/Wallet')

// GET all transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate('walletId')
            .sort({ date: -1 })
            .lean()

        // total income and expense (for FLOW OVERVIEW chart)
        const totalIncome = transactions
            .filter(t => t.transactionType === "income")
            .reduce((sum, t) => sum + (t.amount || 0), 0)

        const totalExpense = transactions
            .filter(t => t.transactionType === "expense")
            .reduce((sum, t) => sum + (t.amount || 0), 0)

        // top categories (for TOP CATEGORIES section)
        const categoryTotals = transactions
            .filter(t => t.transactionType === "expense")
            .reduce((acc, t) => {
                const categoryName = t.category || 'Others'
                acc[categoryName] = (acc[categoryName] || 0) + (t.amount || 0)
                return acc
            }, {})

        const topCategories = Object.entries(categoryTotals)
            .map(([category, total]) => ({ category, total }))
            .sort((a, b) => b.total - a.total)

        res.json({ 
            success: true,
            data: {
                transactions, 
                totalIncome, 
                totalExpense, 
                topCategories 
            }
        })
    } catch (err) {
        console.error('Error fetching transactions:', err);
        res.status(500).json({ success: false, message: err.message })
    }
}

// GET transactions by wallet
const getTransactionsByWallet = async (req, res) => {
    try {
        const transactions = await Transaction.find({ 
            walletId: req.params.walletId 
        })
        .populate('walletId')
        .sort({ date: -1 })
        res.json({ success: true, data: { transactions } })
    } catch (err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// GET single transaction
const getTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id)
            .populate('walletId')
        if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" })
        res.json({ success: true, data: { transaction } })
    } catch (err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

// POST create transaction + auto update wallet balance
const createTransaction = async (req, res) => {
    try {
        const transaction = new Transaction(req.body)
        const saved = await transaction.save()

        // auto update wallet balance
        const { amount, transactionType, walletId } = req.body
        if (walletId) {
            const operator = transactionType === "income" ? amount : -amount
            await Wallet.findByIdAndUpdate(walletId, {
                $inc: { balance: operator }
            })
        }

        res.status(201).json({ success: true, data: saved })
    } catch (err) {
        console.error('Error creating transaction:', err.message);
        res.status(400).json({ message: err.message })
    }
}

// PUT update transaction
const updateTransaction = async (req, res) => {
    try {
        const updated = await Transaction.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        if (!updated) return res.status(404).json({ success: false, message: "Transaction not found" })
        res.json({ success: true, data: updated })
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
}

// DELETE transaction + reverse wallet balance
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id)
        if (!transaction) return res.status(404).json({ message: "Transaction not found" })

        // reverse the balance
        const operator = transaction.transactionType === "income"
            ? -transaction.amount
            : transaction.amount
        await Wallet.findByIdAndUpdate(transaction.walletId, {
            $inc: { balance: operator }
        })

        await transaction.deleteOne()
        res.json({ success: true, message: "Transaction deleted" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

module.exports = { 
    getTransactions, 
    getTransactionsByWallet, 
    getTransaction, 
    createTransaction, 
    updateTransaction, 
    deleteTransaction 
}