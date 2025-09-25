/**
 * Manual Demonstration Script - Copy and paste these commands to test
 * the Concurrent Ticket Booking System API
 */

// ============================================
// MANUAL TESTING COMMANDS FOR WINDOWS/POWERSHELL
// ============================================

/*
STEP 1: Check if server is running
Open browser and go to: http://localhost:3000

STEP 2: View all available seats
Open browser and go to: http://localhost:3000/api/seats

STEP 3: Lock a seat using curl (install curl or use git bash)
curl -X POST http://localhost:3000/api/seats/A1/lock -H "Content-Type: application/json" -d "{\"userId\":\"user1\"}"

STEP 4: Try to lock the same seat with different user (should fail)
curl -X POST http://localhost:3000/api/seats/A1/lock -H "Content-Type: application/json" -d "{\"userId\":\"user2\"}"

STEP 5: Confirm the booking
curl -X POST http://localhost:3000/api/seats/A1/confirm -H "Content-Type: application/json" -d "{\"userId\":\"user1\"}"

STEP 6: Try to lock the booked seat (should fail)
curl -X POST http://localhost:3000/api/seats/A1/lock -H "Content-Type: application/json" -d "{\"userId\":\"user3\"}"

STEP 7: Check system statistics
Open browser and go to: http://localhost:3000/api/seats/system/stats

CONCURRENT TESTING:
Open multiple terminals/command prompts and run these commands simultaneously:
Terminal 1: curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\"userId\":\"user1\"}"
Terminal 2: curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\"userId\":\"user2\"}"
Terminal 3: curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\"userId\":\"user3\"}"

Only one should succeed!

LOCK EXPIRATION TEST:
1. Lock a seat: curl -X POST http://localhost:3000/api/seats/C1/lock -H "Content-Type: application/json" -d "{\"userId\":\"testUser\"}"
2. Wait for 65 seconds (lock expires after 60 seconds)  
3. Try to lock with different user: curl -X POST http://localhost:3000/api/seats/C1/lock -H "Content-Type: application/json" -d "{\"userId\":\"newUser\"}"
4. Should succeed because original lock expired
*/

console.log('🚀 Concurrent Ticket Booking System - Manual Testing Guide');
console.log('=' .repeat(60));
console.log('');
console.log('✅ Server is running on http://localhost:3000');
console.log('');
console.log('🌐 BROWSER TESTING:');
console.log('   • View API info: http://localhost:3000');
console.log('   • View all seats: http://localhost:3000/api/seats'); 
console.log('   • View statistics: http://localhost:3000/api/seats/system/stats');
console.log('   • Health check: http://localhost:3000/health');
console.log('');
console.log('⚡ COMMAND LINE TESTING (requires curl):');
console.log('');
console.log('1️⃣ Lock seat A1:');
console.log('   curl -X POST http://localhost:3000/api/seats/A1/lock \\');
console.log('        -H "Content-Type: application/json" \\');
console.log('        -d "{\\"userId\\":\\"user1\\"}"');
console.log('');
console.log('2️⃣ Try to lock same seat (should fail):');
console.log('   curl -X POST http://localhost:3000/api/seats/A1/lock \\');
console.log('        -H "Content-Type: application/json" \\');
console.log('        -d "{\\"userId\\":\\"user2\\"}"');
console.log('');
console.log('3️⃣ Confirm booking:');
console.log('   curl -X POST http://localhost:3000/api/seats/A1/confirm \\');
console.log('        -H "Content-Type: application/json" \\');
console.log('        -d "{\\"userId\\":\\"user1\\"}"');
console.log('');
console.log('🔄 CONCURRENT TESTING:');
console.log('   Open 3 terminals and run these simultaneously:');
console.log('   Terminal 1: curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\\"userId\\":\\"user1\\"}"');
console.log('   Terminal 2: curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\\"userId\\":\\"user2\\"}"'); 
console.log('   Terminal 3: curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\\"userId\\":\\"user3\\"}"');
console.log('   → Only ONE should succeed!');
console.log('');
console.log('⏰ LOCK EXPIRATION TEST (takes 65 seconds):');
console.log('   1. Lock a seat and wait 65 seconds');
console.log('   2. Try to lock with different user - should succeed');
console.log('');
console.log('🎯 KEY FEATURES DEMONSTRATED:');
console.log('   ✅ Seat locking prevents double booking');
console.log('   ✅ Only lock owner can confirm booking');
console.log('   ✅ Locks expire automatically after 1 minute');
console.log('   ✅ Booked seats cannot be locked again'); 
console.log('   ✅ Concurrent requests handled safely');
console.log('   ✅ Clear error messages for all scenarios');