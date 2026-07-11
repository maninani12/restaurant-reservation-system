// One-time cleanup: run this if you added the confirmationCode field to an
// existing database that already had reservations without it.
// Usage: node utils/clearReservations.js
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Reservation = require('../models/Reservation');

(async () => {
  await connectDB();
  const result = await Reservation.deleteMany({});
  console.log(`Deleted ${result.deletedCount} old test reservations.`);
  await mongoose.connection.close();
  process.exit(0);
})();
