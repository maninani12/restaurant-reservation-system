const express = require('express');
const router = express.Router();
const { getTables, createTable, updateTable, deleteTable, getAvailability } = require('../controllers/tableController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

router.get('/availability', protect, getAvailability);
router.get('/', protect, getTables);
router.post('/', protect, authorize(ROLES.ADMIN), createTable);
router.put('/:id', protect, authorize(ROLES.ADMIN), updateTable);
router.delete('/:id', protect, authorize(ROLES.ADMIN), deleteTable);

module.exports = router;
