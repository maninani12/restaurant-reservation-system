const Table = require('../models/Table');
const Reservation = require('../models/Reservation');
const { asyncHandler } = require('../middleware/errorHandler');
const { TIME_SLOTS, RESERVATION_STATUS } = require('../utils/constants');

// GET /api/tables  -> list all active tables (any authenticated user)
const getTables = asyncHandler(async (req, res) => {
  const tables = await Table.find({ isActive: true }).sort('tableNumber');
  res.json({ tables, timeSlots: TIME_SLOTS });
});

// POST /api/tables -> admin only, add a new table
const createTable = asyncHandler(async (req, res) => {
  const { tableNumber, capacity } = req.body;
  if (!tableNumber || !capacity) {
    return res.status(400).json({ message: 'tableNumber and capacity are required' });
  }
  const table = await Table.create({ tableNumber, capacity });
  res.status(201).json(table);
});

// PUT /api/tables/:id -> admin only, update capacity or active state
const updateTable = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id);
  if (!table) return res.status(404).json({ message: 'Table not found' });

  const { capacity, isActive } = req.body;
  if (capacity !== undefined) table.capacity = capacity;
  if (isActive !== undefined) table.isActive = isActive;

  await table.save();
  res.json(table);
});

// DELETE /api/tables/:id -> admin only
const deleteTable = asyncHandler(async (req, res) => {
  const table = await Table.findById(req.params.id);
  if (!table) return res.status(404).json({ message: 'Table not found' });
  await table.deleteOne();
  res.json({ message: 'Table removed' });
});

// GET /api/tables/availability?date=YYYY-MM-DD&timeSlot=12:00-13:00
// Lets the customer see, before they even open the table dropdown, exactly
// which tables are free for that date+slot. This doesn't replace the
// server-side conflict check on booking (that's still the source of truth) —
// it's a read-only preview so the person isn't guessing and hitting 409s.
const getAvailability = asyncHandler(async (req, res) => {
  const { date, timeSlot } = req.query;

  if (!date || !timeSlot) {
    return res.status(400).json({ message: 'date and timeSlot query params are required' });
  }
  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ message: `timeSlot must be one of: ${TIME_SLOTS.join(', ')}` });
  }

  const tables = await Table.find({ isActive: true }).sort('tableNumber');
  const bookedReservations = await Reservation.find({
    date,
    timeSlot,
    status: RESERVATION_STATUS.CONFIRMED,
  }).select('table');

  const bookedTableIds = new Set(bookedReservations.map((r) => r.table.toString()));

  const result = tables.map((t) => ({
    _id: t._id,
    tableNumber: t.tableNumber,
    capacity: t.capacity,
    isAvailable: !bookedTableIds.has(t._id.toString()),
  }));

  res.json({ date, timeSlot, tables: result });
});

module.exports = { getTables, createTable, updateTable, deleteTable, getAvailability };
