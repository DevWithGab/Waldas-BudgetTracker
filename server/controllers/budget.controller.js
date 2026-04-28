const Budget = require('../models/Budget')
const Transaction = require('../models/Transcation')

const getBudgets = async (req, res) => {
    try {
        const { month, year } = req.query
        const budgets = await Budget.find({ month, year })

        // calculate spent so far per category from transactions
        const budgetsWithSpent = await Promise.all(budgets.map(async (budget) => {
            const transactions = await Transaction.find({
                category: budget.category,
                transactionType: "expense",
                date: {
                    $gte: new Date(year, month - 1, 1),   // start of month
                    $lte: new Date(year, month, 0)         // end of month
                }
            })

            const spentSoFar = transactions.reduce((sum, t) => sum + t.amount, 0)
            const remaining = budget.amount - spentSoFar
            const percentage = Math.round((spentSoFar / budget.amount) * 100)
            const isExceeded = spentSoFar > budget.amount

            return {
                ...budget.toObject(),
                spentSoFar,
                remaining,
                percentage,
                isExceeded
            }
        }))

        // total allocated and consumed (for your master utilization)
        const totalAllocated = budgets.reduce((sum, b) => sum + b.amount, 0)
        const totalConsumed = budgetsWithSpent.reduce((sum, b) => sum + b.spentSoFar, 0)

        res.status(200).json({
            success: true,
            data: {
                budgets: budgetsWithSpent,
                totalAllocated,
                totalConsumed
            }
        })
    } catch (err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

const createBudget = async (req, res) => {
    try {
        const budget = new Budget(req.body)
        const saved = await budget.save()
        res.status(201).json({ success: true, data: saved })
    } catch (err) {
        res.status(400).json({ success: false, message: err.message })
    }
}

const updateBudget = async (req, res) => {
    try {
        const updated = await Budget.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        if (!updated) return res.status(404).json({ success: false, message: "Budget not found" })
        res.status(200).json({ success: true, data: updated })
    } catch (err) {
        res.status(400).json({ success: false, message: err.message })
    }
}

const deleteBudget = async (req, res) => {
    try {
        await Budget.findByIdAndDelete(req.params.id)
        res.status(200).json({ success: true, message: "Budget deleted" })
    } catch (err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget }