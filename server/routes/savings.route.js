const express = require('express')
const router = express.Router()
const { getSavings, createSavings, updateSavings, deleteSavings } = require('../controllers/savings.controller')

router.get('/', getSavings)
router.post('/', createSavings)
router.put('/:id', updateSavings)
router.delete('/:id', deleteSavings)

module.exports = router