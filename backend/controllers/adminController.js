const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { asyncHandler } = require('../middleware/errorHandler');
const { TIME_SLOTS, RESERVATION_STATUS } = require('../utils/constants');

// GET /api/admin/reservations?date=YYYY-MM-DD  (admin - all reservations, optional date filter)
const getAllReservations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.date) filter.date = req.query.date;
  if (req.query.status) filter.status = req.query.status;

  const reservations = await Reservation.find(filter)
    .populate('table', 'tableNumber capacity')
    .populate('user', 'name email')
    .sort({ date: -1, timeSlot: 1 });

  res.json(reservations);
});

// PUT /api/admin/reservations/:id  (admin - update any reservation)
const updateReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

  const { date, timeSlot, guests, tableId, status } = req.body;

  if (timeSlot && !TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ message: `timeSlot must be one of: ${TIME_SLOTS.join(', ')}` });
  }

  const newTableId = tableId || reservation.table;
  const newDate = date || reservation.date;
  const newTimeSlot = timeSlot || reservation.timeSlot;
  const newGuests = guests || reservation.guests;

  // Re-validate capacity if table or guest count is changing
  const table = await Table.findById(newTableId);
  if (!table) return res.status(404).json({ message: 'Table not found' });
  if (newGuests > table.capacity) {
    return res.status(409).json({
      message: `Table ${table.tableNumber} only seats ${table.capacity} guests`,
    });
  }

  // Re-check conflicts if date/time/table is changing (excluding this reservation itself)
  if (date || timeSlot || tableId) {
    const conflict = await Reservation.findOne({
      _id: { $ne: reservation._id },
      table: newTableId,
      date: newDate,
      timeSlot: newTimeSlot,
      status: RESERVATION_STATUS.CONFIRMED,
    });
    if (conflict) {
      return res.status(409).json({
        message: `Table ${table.tableNumber} is already booked for ${newDate} at ${newTimeSlot}`,
      });
    }
  }

  reservation.table = newTableId;
  reservation.date = newDate;
  reservation.timeSlot = newTimeSlot;
  reservation.guests = newGuests;
  if (status && [RESERVATION_STATUS.CONFIRMED, RESERVATION_STATUS.CANCELLED].includes(status)) {
    reservation.status = status;
  }

  await reservation.save();
  const populated = await reservation.populate([
    { path: 'table', select: 'tableNumber capacity' },
    { path: 'user', select: 'name email' },
  ]);
  res.json(populated);
});

// DELETE /api/admin/reservations/:id  (admin - cancel any reservation)
const cancelAnyReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) return res.status(404).json({ message: 'Reservation not found' });

  reservation.status = RESERVATION_STATUS.CANCELLED;
  await reservation.save();
  res.json({ message: 'Reservation cancelled by admin', reservation });
});

module.exports = { getAllReservations, updateReservation, cancelAnyReservation };
