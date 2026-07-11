const express = require('express');
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  cancelMyReservation,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createReservation);
router.get('/my', protect, getMyReservations);
router.delete('/:id', protect, cancelMyReservation);

module.exports = router;
