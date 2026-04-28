const Savings = require('../models/Savings')

const getSavings = async (req, res) => {
    try {
        const savings = await Savings.find()
        res.status(200).json({ success: true, data: savings })
    } catch (err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

const createSavings = async (req, res) => {
    try {
        const savings = new Savings(req.body)
        const saved = await savings.save()
        res.status(201).json({ success: true, data: saved })
    } catch (err) {
        res.status(400).json({ success: false, message: err.message })
    }
}

const updateSavings = async (req, res) => {
    try {
        const updated = await Savings.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        )
        if (!updated) return res.status(404).json({ success: false, message: "Savings not found" })
        res.status(200).json({ success: true, data: updated })
    } catch (err) {
        res.status(400).json({ success: false, message: err.message })
    }
}

const deleteSavings = async (req, res) => {
    try {
        await Savings.findByIdAndDelete(req.params.id)
        res.status(200).json({ success: true, message: "Savings deleted" })
    } catch (err) {
        res.status(500).json({ success: false, message: err.message })
    }
}

module.exports = { getSavings, createSavings, updateSavings, deleteSavings }