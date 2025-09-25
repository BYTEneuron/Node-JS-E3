# Concurrent Ticket Booking System

A Node.js and Express.js application that simulates a ticket booking system with seat locking and confirmation mechanisms to prevent double booking in concurrent scenarios.

## 🎯 Features

- **Seat Management**: View all available seats in a theater/event layout (10x10 grid, 100 seats total)
- **Seat Locking**: Temporarily lock seats to prevent other users from booking them
- **Automatic Lock Expiration**: Locks automatically expire after 1 minute if not confirmed
- **Booking Confirmation**: Confirm locked seats to complete the booking process
- **Concurrent Safety**: Thread-safe operations to handle multiple simultaneous requests
- **Clear API Responses**: Comprehensive success and error messages for all scenarios
- **User Management**: Track which user locked or booked each seat

## 🏗️ Architecture

```
├── server.js              # Main Express server
├── models/
│   └── seatModel.js       # Seat data management and business logic
├── routes/
│   └── seatRoutes.js      # API endpoints and request handling
├── test/
│   └── concurrent-test.js # Concurrent testing suite
├── package.json           # Project dependencies and scripts
└── README.md             # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the server**:
   ```bash
   npm start
   ```

3. **For development (with auto-restart)**:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### Get All Seats
```http
GET /api/seats
```
Returns all seats with their current status and system statistics.

### Get Specific Seat
```http
GET /api/seats/:seatId
```
Returns details for a specific seat (e.g., `/api/seats/A1`).

### Lock a Seat
```http
POST /api/seats/:seatId/lock
Content-Type: application/json

{
  "userId": "user123"
}
```
Temporarily locks a seat for the specified user (expires in 1 minute).

### Confirm Booking
```http
POST /api/seats/:seatId/confirm
Content-Type: application/json

{
  "userId": "user123"
}
```
Confirms the booking for a previously locked seat.

### Release Lock
```http
POST /api/seats/:seatId/release
Content-Type: application/json

{
  "userId": "user123"
}
```
Manually releases a lock before it expires.

### Get User's Seats
```http
GET /api/seats/user/:userId
```
Returns all seats locked or booked by a specific user.

### System Statistics
```http
GET /api/seats/system/stats
```
Returns current system statistics (available, locked, booked seat counts).

### Health Check
```http
GET /health
```
Server health status endpoint.

## 🧪 Testing

### Run Concurrent Tests
```bash
npm test
```

This runs a comprehensive test suite that simulates:
- Multiple users trying to lock the same seat simultaneously
- Complete booking flow (lock → confirm → verify protection)
- Invalid operations (confirming without lock, etc.)
- System status verification

### Manual Testing with curl

1. **Lock a seat**:
   ```bash
   curl -X POST http://localhost:3000/api/seats/A1/lock \
     -H "Content-Type: application/json" \
     -d '{"userId": "user1"}'
   ```

2. **Try to lock the same seat with different user**:
   ```bash
   curl -X POST http://localhost:3000/api/seats/A1/lock \
     -H "Content-Type: application/json" \
     -d '{"userId": "user2"}'
   ```

3. **Confirm the booking**:
   ```bash
   curl -X POST http://localhost:3000/api/seats/A1/confirm \
     -H "Content-Type: application/json" \
     -d '{"userId": "user1"}'
   ```

4. **View all seats**:
   ```bash
   curl http://localhost:3000/api/seats
   ```

## 🔒 Seat Locking Mechanism

### How It Works

1. **Lock Request**: When a user requests to lock a seat, the system checks:
   - Seat exists and is available
   - Seat is not already locked by another user
   - Seat is not already booked

2. **Lock Granted**: If valid, the seat is locked and:
   - A 1-minute timeout is set for automatic release
   - Seat status changes to "locked"
   - Lock ownership is recorded

3. **Concurrent Protection**: Multiple simultaneous lock requests for the same seat will result in only one success

4. **Automatic Expiration**: If not confirmed within 1 minute, the lock automatically expires and the seat becomes available again

### Seat States

- **Available**: Seat can be locked by any user
- **Locked**: Seat is temporarily held by a user (expires in 1 minute)
- **Booked**: Seat is permanently reserved (booking confirmed)

## 🎫 Seat Layout

The system uses a 10x10 grid layout:
```
   1  2  3  4  5  6  7  8  9  10
A [A1][A2][A3][A4][A5][A6][A7][A8][A9][A10]
B [B1][B2][B3][B4][B5][B6][B7][B8][B9][B10]
C [C1][C2][C3][C4][C5][C6][C7][C8][C9][C10]
...
J [J1][J2][J3][J4][J5][J6][J7][J8][J9][J10]
```

Total: 100 seats (A1 to J10)

## 🔧 Configuration

### Lock Timeout
The lock timeout is set to 1 minute (60,000ms) and can be modified in `models/seatModel.js`:
```javascript
const LOCK_TIMEOUT_MS = 60 * 1000; // 1 minute
```

### Seat Grid Size
The seat layout can be modified in the `initializeSeats()` function in `models/seatModel.js`.

## 📊 Response Format

All API responses follow a consistent format:

**Success Response**:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

**Error Response**:
```json
{
  "success": false,
  "message": "Error description"
}
```

## 🛡️ Error Handling

The system handles various error scenarios:

- **Seat Not Found**: When trying to operate on non-existent seats
- **Already Locked**: When trying to lock a seat that's already locked by another user
- **Already Booked**: When trying to lock or modify a booked seat
- **Invalid Lock**: When trying to confirm/release a seat not locked by the user
- **Validation Errors**: Missing or invalid userId in requests

## 🎯 Concurrent Safety Features

1. **Atomic Operations**: All seat state changes are atomic
2. **Lock Ownership**: Only the user who locked a seat can confirm or release it
3. **Timeout Management**: Automatic cleanup of expired locks
4. **Status Validation**: Comprehensive state checking before operations
5. **Race Condition Prevention**: Proper handling of simultaneous requests

## 🚦 Status Codes

- `200 OK`: Successful operation
- `400 Bad Request`: Invalid input data
- `404 Not Found`: Seat not found
- `409 Conflict`: Seat already locked/booked
- `500 Internal Server Error`: Server error

## 📝 Example Usage Scenario

1. User A locks seat A1 → Success
2. User B tries to lock seat A1 → Fails (already locked)
3. User A confirms booking for seat A1 → Success (seat now booked)
4. User C tries to lock seat A1 → Fails (already booked)
5. User A locks seat B1 but doesn't confirm → Auto-releases after 1 minute
6. User C locks seat B1 → Success (now available after timeout)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning and development purposes.