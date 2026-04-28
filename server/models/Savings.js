const mongoose = require('mongoose')

const savingsSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true      // "New Laptop"
    },
    targetAmount: {
        type: Number,
        required: true      // target amount
    },
    currentProgress: {
        type: Number,
        default: 0          // current progress
    },
    deadline: {
        type: Date          // optional
    }
}, { timestamps: true })

module.exports = mongoose.model("Savings", savingsSchema)