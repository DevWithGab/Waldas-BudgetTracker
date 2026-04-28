const mongoose = require('mongoose')

const walletSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    }, // eg. Gcash, BPI, Physical Money
    bankName: {
        type: String,
    },
    balance: {
        type: Number,
        default: 0,
    },
    type: {
        type: String,
        enum: ["debit", "credit", "cash", "ewallet", "savings"],
        required: true,
    },
    currency: {
        type: String,
        default: "PHP"
    },
    creditLimit: {
        type: Number,
    },
    color: String
}, { timestamps: true });

module.exports = mongoose.model("Wallet", walletSchema);