// Fixed set of bookable time slots.
// Design decision: using fixed, non-overlapping slots (rather than free-form
// start/end times) turns "prevent overlapping reservations" into a simple
// (table + date + timeSlot) uniqueness check instead of interval-overlap math.
// This is documented as an assumption in the README.
const TIME_SLOTS = [
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '19:00-20:00',
  '20:00-21:00',
  '21:00-22:00',
];

const ROLES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
};

const RESERVATION_STATUS = {
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
};

// Short, human-readable booking reference — e.g. RES-7F3K2.
// Not cryptographically unique on its own; the DB's unique index on
// confirmationCode is what actually guarantees no collisions.
const generateConfirmationCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I to avoid confusion
  let code = '';
  for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `RES-${code}`;
};

module.exports = { TIME_SLOTS, ROLES, RESERVATION_STATUS, generateConfirmationCode };
