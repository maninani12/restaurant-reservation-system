const mongoose = require('mongoose');
const { TIME_SLOTS, RESERVATION_STATUS } = require('../utils/constants');

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    date: { type: String, required: true }, // stored as 'YYYY-MM-DD' for easy exact-match querying
    timeSlot: { type: String, enum: TIME_SLOTS, required: true },
    guests: { type: Number, required: true, min: 1 },
    confirmationCode: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: [RESERVATION_STATUS.CONFIRMED, RESERVATION_STATUS.CANCELLED],
      default: RESERVATION_STATUS.CONFIRMED,
    },
  },
  { timestamps: true }
);

// Speeds up the conflict-check query (table + date + timeSlot + status)
reservationSchema.index({ table: 1, date: 1, timeSlot: 1, status: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
