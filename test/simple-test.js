/**
 * Simple Testing Script using PowerShell-compatible HTTP requests
 */

const http = require('http');

// Test individual API endpoints
async function testAPI() {
    console.log('🚀 Testing Concurrent Ticket Booking System API');
    console.log('='.repeat(50));

    // Test 1: Health check
    console.log('\n1️⃣ Testing Health Endpoint...');
    try {
        const response = await fetch('http://localhost:3000/health');
        const data = await response.json();
        console.log('✅ Health check:', data.status);
    } catch (error) {
        console.log('❌ Server not responding. Please start the server first.');
        console.log('   Run: npm start');
        return;
    }

    // Test 2: Get all seats
    console.log('\n2️⃣ Getting all seats...');
    try {
        const response = await fetch('http://localhost:3000/api/seats');
        const data = await response.json();
        console.log(`✅ Retrieved ${data.data.statistics.total} seats`);
        console.log(`   Available: ${data.data.statistics.available}`);
        console.log(`   Locked: ${data.data.statistics.locked}`);
        console.log(`   Booked: ${data.data.statistics.booked}`);
    } catch (error) {
        console.log('❌ Failed to get seats:', error.message);
    }

    // Test 3: Lock a seat
    console.log('\n3️⃣ Locking seat A1...');
    try {
        const response = await fetch('http://localhost:3000/api/seats/A1/lock', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: 'testUser1' })
        });
        const data = await response.json();
        console.log(`${data.success ? '✅' : '❌'} ${data.message}`);
    } catch (error) {
        console.log('❌ Failed to lock seat:', error.message);
    }

    // Test 4: Try to lock the same seat with different user
    console.log('\n4️⃣ Attempting to lock A1 with different user...');
    try {
        const response = await fetch('http://localhost:3000/api/seats/A1/lock', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: 'testUser2' })
        });
        const data = await response.json();
        console.log(`${data.success ? '❌ ISSUE' : '✅'} ${data.message}`);
    } catch (error) {
        console.log('❌ Error:', error.message);
    }

    // Test 5: Confirm booking
    console.log('\n5️⃣ Confirming booking for A1...');
    try {
        const response = await fetch('http://localhost:3000/api/seats/A1/confirm', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: 'testUser1' })
        });
        const data = await response.json();
        console.log(`${data.success ? '✅' : '❌'} ${data.message}`);
    } catch (error) {
        console.log('❌ Failed to confirm booking:', error.message);
    }

    // Test 6: Try to lock the booked seat
    console.log('\n6️⃣ Attempting to lock booked seat A1...');
    try {
        const response = await fetch('http://localhost:3000/api/seats/A1/lock', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ userId: 'testUser3' })
        });
        const data = await response.json();
        console.log(`${data.success ? '❌ ISSUE' : '✅'} ${data.message}`);
    } catch (error) {
        console.log('❌ Error:', error.message);
    }

    // Test 7: Get final statistics
    console.log('\n7️⃣ Final system status...');
    try {
        const response = await fetch('http://localhost:3000/api/seats/system/stats');
        const data = await response.json();
        const stats = data.data;
        console.log(`📈 Available: ${stats.available}, Locked: ${stats.locked}, Booked: ${stats.booked}`);
    } catch (error) {
        console.log('❌ Failed to get stats:', error.message);
    }

    console.log('\n🎉 Basic API test completed!');
    console.log('\n💡 To test concurrent access, open multiple terminals and run:');
    console.log('   curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\\"userId\\":\\"user1\\"}"');
    console.log('   curl -X POST http://localhost:3000/api/seats/B1/lock -H "Content-Type: application/json" -d "{\\"userId\\":\\"user2\\"}"');
}

// Check if fetch is available (Node.js 18+)
if (typeof fetch === 'undefined') {
    console.log('❌ This test requires Node.js 18+ with native fetch support.');
    console.log('💡 Alternatively, start the server and test with:');
    console.log('   Invoke-RestMethod -Uri http://localhost:3000/health');
    console.log('   Invoke-RestMethod -Uri http://localhost:3000/api/seats');
    process.exit(1);
}

testAPI().catch(console.error);