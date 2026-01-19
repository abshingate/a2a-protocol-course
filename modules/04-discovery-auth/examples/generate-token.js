/**
 * Generate JWT token for Bearer authentication
 */

import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.SECRET_KEY || 'your-secret-key-change-in-production';

// Generate a token
const token = jwt.sign(
  {
    user_id: 'client-1',
    type: 'bearer',
    exp: Math.floor(Date.now() / 1000) + (60 * 60) // 1 hour
  },
  SECRET_KEY
);

console.log('Generated Bearer Token:');
console.log(token);
console.log('\nUse this token in Authorization header:');
console.log(`Authorization: Bearer ${token}`);
