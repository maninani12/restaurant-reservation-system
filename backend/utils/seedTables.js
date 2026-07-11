// Run with: npm run seed
// Seeds a fixed set of restaurant tables and one default admin account.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Table = require('../models/Table');
const User = require('../models/User');
const { ROLES } = require('./constants');

const tables = [
  { tableNumber: 1, capacity: 2 },
  { tableNumber: 2, capacity: 2 },
  { tableNumber: 3, capacity: 4 },
  { tableNumber: 4, capacity: 4 },
  { tableNumber: 5, capacity: 6 },
  { tableNumber: 6, capacity: 8 },
];

const seed = async () => {
  await connectDB();

  await Table.deleteMany({});
  await Table.insertMany(tables);
  console.log(`Seeded ${tables.length} tables.`);

  const adminEmail = 'admin@restaurant.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'Restaurant Admin',
      email: adminEmail,
      password: 'admin123', // change immediately after first login
      role: ROLES.ADMIN,
    });
    console.log(`Seeded default admin -> email: ${adminEmail} / password: admin123`);
  } else {
    console.log('Admin account already exists, skipped.');
  }

  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
