const mongoose = require('mongoose')

const budgetSchema = new mongoose.Schema({
    category: {
        type: String,
        enum: [
            "Food & Dining",
            "Transportation",
            "Shopping",
            "Entertainment",
            "Health",
            "Bills & Utilities",
            "Education",
            "Others"
        ],
        required: true
    },
    amount: {
        type: Number,
        required: true      // the budget target (e.g ₱4,000)
    },
    color: {
        type: String        // orange, yellow, blue from your UI
    },
    month: {
        type: Number,       // 1-12 (for monthly budgets)
        required: true
    },
    year: {
        type: Number,
        required: true
    }
}, { timestamps: true })

module.exports = mongoose.model("Budget", budgetSchema)