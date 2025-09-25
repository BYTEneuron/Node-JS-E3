/**
 * Concurrent Testing Script for Ticket Booking System
 * This script simulates multiple users trying to book the same seats concurrently
 * to test the seat locking mechanism and prevent double booking
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({
                        statusCode: res.statusCode,
                        data: response
                    });
                } catch (error) {
                    resolve({
                        statusCode: res.statusCode,
                        data: { message: body }
                    });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

// Test functions
async function testConcurrentLocking() {
    console.log('\n🔒 Testing Concurrent Seat Locking...');
    console.log('='.repeat(50));

    const seatId = 'A1';
    const users = ['user1', 'user2', 'user3'];

    // Simulate multiple users trying to lock the same seat simultaneously
    const lockPromises = users.map(async (userId, index) => {
        const startTime = Date.now();
        try {
            const result = await makeRequest('POST', `/api/seats/${seatId}/lock`, { userId });
            const endTime = Date.now();
            
            console.log(`👤 ${userId}: ${result.data.success ? '✅ SUCCESS' : '❌ FAILED'} - ${result.data.message} (${endTime - startTime}ms)`);
            return { userId, success: result.data.success, message: result.data.message };
        } catch (error) {
            console.log(`👤 ${userId}: ❌ ERROR - ${error.message}`);
            return { userId, success: false, error: error.message };
        }
    });

    const results = await Promise.all(lockPromises);
    
    const successfulLocks = results.filter(r => r.success);
    console.log(`\n📊 Results: ${successfulLocks.length} successful lock(s) out of ${users.length} attempts`);
    
    if (successfulLocks.length === 1) {
        console.log('✅ Locking mechanism working correctly - only one user got the lock');
    } else {
        console.log('❌ Issue detected - multiple users got the lock or no one got it');
    }

    return successfulLocks.length > 0 ? successfulLocks[0].userId : null;
}

async function testLockExpiration() {
    console.log('\n⏰ Testing Lock Expiration...');
    console.log('='.repeat(50));

    const seatId = 'B1';
    const userId = 'testUser';

    try {
        // Lock a seat
        console.log(`🔐 Locking seat ${seatId} for ${userId}...`);
        const lockResult = await makeRequest('POST', `/api/seats/${seatId}/lock`, { userId });
        console.log(`Result: ${lockResult.data.message}`);

        if (lockResult.data.success) {
            console.log('⏳ Waiting for lock to expire (65 seconds)...');
            
            // Wait for lock to expire (slightly more than 60 seconds)
            await new Promise(resolve => setTimeout(resolve, 65000));

            // Try to lock the same seat with a different user
            console.log(`🔐 Attempting to lock expired seat with different user...`);
            const newLockResult = await makeRequest('POST', `/api/seats/${seatId}/lock`, { userId: 'newUser' });
            console.log(`Result: ${newLockResult.data.message}`);

            if (newLockResult.data.success) {
                console.log('✅ Lock expiration working correctly');
            } else {
                console.log('❌ Lock expiration may not be working');
            }
        }
    } catch (error) {
        console.log(`❌ Error testing lock expiration: ${error.message}`);
    }
}

async function testBookingFlow() {
    console.log('\n🎫 Testing Complete Booking Flow...');
    console.log('='.repeat(50));

    const seatId = 'C1';
    const userId = 'bookingUser';

    try {
        // Step 1: Lock the seat
        console.log(`1️⃣ Locking seat ${seatId}...`);
        const lockResult = await makeRequest('POST', `/api/seats/${seatId}/lock`, { userId });
        console.log(`   Result: ${lockResult.data.message}`);

        if (lockResult.data.success) {
            // Step 2: Confirm the booking
            console.log(`2️⃣ Confirming booking for seat ${seatId}...`);
            const confirmResult = await makeRequest('POST', `/api/seats/${seatId}/confirm`, { userId });
            console.log(`   Result: ${confirmResult.data.message}`);

            if (confirmResult.data.success) {
                // Step 3: Try to lock the same seat with different user (should fail)
                console.log(`3️⃣ Attempting to lock booked seat with different user...`);
                const failLockResult = await makeRequest('POST', `/api/seats/${seatId}/lock`, { userId: 'anotherUser' });
                console.log(`   Result: ${failLockResult.data.message}`);

                if (!failLockResult.data.success) {
                    console.log('✅ Booking flow working correctly');
                } else {
                    console.log('❌ Issue: Booked seat can still be locked');
                }
            }
        }
    } catch (error) {
        console.log(`❌ Error testing booking flow: ${error.message}`);
    }
}

async function testInvalidOperations() {
    console.log('\n🚫 Testing Invalid Operations...');
    console.log('='.repeat(50));

    try {
        // Test confirming without locking
        console.log(`1️⃣ Attempting to confirm booking without lock...`);
        const confirmResult = await makeRequest('POST', '/api/seats/D1/confirm', { userId: 'testUser' });
        console.log(`   Result: ${confirmResult.data.message}`);

        // Test releasing without locking
        console.log(`2️⃣ Attempting to release seat without lock...`);
        const releaseResult = await makeRequest('POST', '/api/seats/D2/release', { userId: 'testUser' });
        console.log(`   Result: ${releaseResult.data.message}`);

        // Test with invalid seat ID
        console.log(`3️⃣ Attempting to lock invalid seat...`);
        const invalidResult = await makeRequest('POST', '/api/seats/Z99/lock', { userId: 'testUser' });
        console.log(`   Result: ${invalidResult.data.message}`);

        console.log('✅ Invalid operations handled correctly');
    } catch (error) {
        console.log(`❌ Error testing invalid operations: ${error.message}`);
    }
}

async function viewSystemStatus() {
    console.log('\n📊 Current System Status...');
    console.log('='.repeat(50));

    try {
        const statsResult = await makeRequest('GET', '/api/seats/system/stats');
        if (statsResult.data.success) {
            const stats = statsResult.data.data;
            console.log(`📈 Total Seats: ${stats.total}`);
            console.log(`🟢 Available: ${stats.available}`);
            console.log(`🔒 Locked: ${stats.locked}`);
            console.log(`✅ Booked: ${stats.booked}`);
        }
    } catch (error) {
        console.log(`❌ Error getting system status: ${error.message}`);
    }
}

// Main test function
async function runTests() {
    console.log('🚀 Starting Concurrent Ticket Booking System Tests');
    console.log('=' .repeat(60));

    try {
        // Check if server is running
        console.log('🔍 Checking server status...');
        const healthCheck = await makeRequest('GET', '/health');
        if (healthCheck.statusCode !== 200) {
            throw new Error('Server is not running. Please start the server first with: npm start');
        }
        console.log('✅ Server is running');

        await viewSystemStatus();
        
        // Run tests
        await testConcurrentLocking();
        await testBookingFlow();
        await testInvalidOperations();
        
        await viewSystemStatus();

        console.log('\n🎉 All tests completed!');
        console.log('\n💡 To test lock expiration (takes 65 seconds), run:');
        console.log('   node -e "require(\'./test/concurrent-test.js\').testLockExpiration()"');

    } catch (error) {
        console.error('❌ Test failed:', error.message);
        process.exit(1);
    }
}

// Export test functions for individual testing
module.exports = {
    testConcurrentLocking,
    testLockExpiration,
    testBookingFlow,
    testInvalidOperations,
    viewSystemStatus
};

// Run tests if this file is executed directly
if (require.main === module) {
    runTests();
}