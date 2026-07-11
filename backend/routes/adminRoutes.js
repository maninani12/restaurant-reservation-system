const express = require('express');
const router = express.Router();
const {
  getAllReservations,
  updateReservation,
  cancelAnyReservation,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../utils/constants');

// Every route here is admin-only
router.use(protect, authorize(ROLES.ADMIN));

router.get('/reservations', getAllReservations);
router.put('/reservations/:id', updateReservation);
router.delete('/reservations/:id', cancelAnyReservation);

module.exports = router;
