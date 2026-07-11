const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { asyncHandler } = require('../middleware/errorHandler');
const { TIME_SLOTS, RESERVATION_STATUS, generateConfirmationCode } = require('../utils/constants');

const isValidDate = (dateStr) => /^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !isNaN(new Date(dateStr).getTime());

// POST /api/reservations  (customer)
const createReservation = asyncHandler(async (req, res) => {
  const { tableId, date, timeSlot, guests } = req.body;

  // ---- Input validation ----
  if (!tableId || !date || !timeSlot || !guests) {
    return res.status(400).json({ message: 'tableId, date, timeSlot, and guests are required' });
  }
  if (!isValidDate(date)) {
    return res.status(400).json({ message: 'date must be in YYYY-MM-DD format' });
  }
  if (new Date(date) < new Date(new Date().toDateString())) {
    return res.status(400).json({ message: 'Cannot book a reservation in the past' });
  }
  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ message: `timeSlot must be one of: ${TIME_SLOTS.join(', ')}` });
  }
  if (guests < 1) {
    return res.status(400).json({ message: 'guests must be at least 1' });
  }

  // ---- Table existence + capacity check ----
  const table = await Table.findById(tableId);
  if (!table || !table.isActive) {
    return res.status(404).json({ message: 'Table not found or not available' });
  }
  if (guests > table.capacity) {
    return res.status(409).json({
      message: `Table ${table.tableNumber} only seats ${table.capacity} guests; you requested ${guests}`,
    });
  }

  // ---- Double-booking / overlap check ----
  // Because time slots are fixed, non-overlapping blocks, a conflict is any
  // OTHER confirmed reservation for the same table on the same date in the
  // same slot. This atomically-checked-then-created pattern has a small race
  // window under heavy concurrency; a production system would enforce this
  // with a unique compound index on (table, date, timeSlot, status=confirmed)
  // or a transaction. Documented as a known limitation in the README.
  const conflict = await Reservation.findOne({
    table: tableId,
    date,
    timeSlot,
    status: RESERVATION_STATUS.CONFIRMED,
  });

  if (conflict) {
    return res.status(409).json({
      message: `Table ${table.tableNumber} is already booked for ${date} at ${timeSlot}`,
    });
  }

  // Confirmation code collisions are astronomically unlikely (32^5 combinations)
  // but we still guard against it with a few retries against the unique index,
  // rather than assuming uniqueness.
  let reservation;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      reservation = await Reservation.create({
        user: req.user._id,
        table: tableId,
        date,
        timeSlot,
        guests,
        confirmationCode: generateConfirmationCode(),
      });
      break;
    } catch (err) {
      if (err.code === 11000 && err.keyPattern?.confirmationCode && attempt < 4) continue;
      throw err;
    }
  }

  const populated = await reservation.populate('table', 'tableNumber capacity');
  res.status(201).json(populated);
});

// GET /api/reservations/my  (customer - own reservations only)
const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ user: req.user._id })
    .populate('table', 'tableNumber capacity')
    .sort({ date: -1, createdAt: -1 });
  res.json(reservations);
});

// DELETE /api/reservations/:id  (customer - can only cancel their own)
const cancelMyReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

  if (reservation.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'You can only cancel your own reservations' });
  }
  if (reservation.status === RESERVATION_STATUS.CANCELLED) {
    return res.status(400).json({ message: 'Reservation is already cancelled' });
  }

  reservation.status = RESERVATION_STATUS.CANCELLED;
  await reservation.save();
  res.json({ message: 'Reservation cancelled', reservation });
});

module.exports = { createReservation, getMyReservations, cancelMyReservation };
