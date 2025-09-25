// Seat states
const SEAT_STATUS = {
    AVAILABLE: 'available',
    LOCKED: 'locked',
    BOOKED: 'booked'
};

// In-memory data structure to store seats
let seats = new Map();

// Lock timeout duration (1 minute)
const LOCK_TIMEOUT_MS = 60 * 1000;

/**
 * Initialize seats for the event/theater
 * Creates a 10x10 grid of seats (100 total seats)
 */
function initializeSeats() {
    seats.clear();
    
    // Create seats in format: A1, A2, ..., A10, B1, B2, ..., J10
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    const seatsPerRow = 10;
    
    rows.forEach(row => {
        for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
            const seatId = `${row}${seatNum}`;
            seats.set(seatId, {
                id: seatId,
                row: row,
                number: seatNum,
                status: SEAT_STATUS.AVAILABLE,
                lockedBy: null,
                lockedAt: null,
                bookedBy: null,
                bookedAt: null,
                lockTimeout: null
            });
        }
    });
    
    console.log(`✅ Initialized ${seats.size} seats`);
}

/**
 * Get all seats with their current status
 */
function getAllSeats() {
    const seatList = Array.from(seats.values()).map(seat => ({
        id: seat.id,
        row: seat.row,
        number: seat.number,
        status: seat.status,
        lockedBy: seat.lockedBy,
        bookedBy: seat.bookedBy,
        lockedAt: seat.lockedAt,
        bookedAt: seat.bookedAt
    }));
    
    return seatList;
}

/**
 * Get seat by ID
 */
function getSeatById(seatId) {
    return seats.get(seatId);
}

/**
 * Lock a seat for a user
 */
function lockSeat(seatId, userId) {
    const seat = seats.get(seatId);
    
    if (!seat) {
        return {
            success: false,
            message: `Seat ${seatId} not found`
        };
    }
    
    // Check if seat is already booked
    if (seat.status === SEAT_STATUS.BOOKED) {
        return {
            success: false,
            message: `Seat ${seatId} is already booked`
        };
    }
    
    // Check if seat is locked by another user
    if (seat.status === SEAT_STATUS.LOCKED && seat.lockedBy !== userId) {
        return {
            success: false,
            message: `Seat ${seatId} is currently locked by another user`
        };
    }
    
    // Check if seat is already locked by the same user
    if (seat.status === SEAT_STATUS.LOCKED && seat.lockedBy === userId) {
        return {
            success: false,
            message: `Seat ${seatId} is already locked by you`
        };
    }
    
    // Clear any existing timeout
    if (seat.lockTimeout) {
        clearTimeout(seat.lockTimeout);
    }
    
    // Lock the seat
    seat.status = SEAT_STATUS.LOCKED;
    seat.lockedBy = userId;
    seat.lockedAt = new Date();
    
    // Set automatic unlock timeout
    seat.lockTimeout = setTimeout(() => {
        releaseSeat(seatId, userId, true);
    }, LOCK_TIMEOUT_MS);
    
    return {
        success: true,
        message: `Seat ${seatId} locked successfully`,
        data: {
            seatId: seat.id,
            lockedBy: seat.lockedBy,
            lockedAt: seat.lockedAt,
            expiresAt: new Date(seat.lockedAt.getTime() + LOCK_TIMEOUT_MS)
        }
    };
}

/**
 * Confirm booking for a locked seat
 */
function confirmBooking(seatId, userId) {
    const seat = seats.get(seatId);
    
    if (!seat) {
        return {
            success: false,
            message: `Seat ${seatId} not found`
        };
    }
    
    // Check if seat is already booked
    if (seat.status === SEAT_STATUS.BOOKED) {
        return {
            success: false,
            message: `Seat ${seatId} is already booked`
        };
    }
    
    // Check if seat is not locked or locked by different user
    if (seat.status !== SEAT_STATUS.LOCKED || seat.lockedBy !== userId) {
        return {
            success: false,
            message: `Cannot confirm booking. Seat ${seatId} is not locked by you`
        };
    }
    
    // Clear the timeout
    if (seat.lockTimeout) {
        clearTimeout(seat.lockTimeout);
        seat.lockTimeout = null;
    }
    
    // Confirm the booking
    seat.status = SEAT_STATUS.BOOKED;
    seat.bookedBy = userId;
    seat.bookedAt = new Date();
    seat.lockedBy = null;
    seat.lockedAt = null;
    
    return {
        success: true,
        message: `Seat ${seatId} booked successfully`,
        data: {
            seatId: seat.id,
            bookedBy: seat.bookedBy,
            bookedAt: seat.bookedAt
        }
    };
}

/**
 * Release a locked seat
 */
function releaseSeat(seatId, userId, isAutoRelease = false) {
    const seat = seats.get(seatId);
    
    if (!seat) {
        return {
            success: false,
            message: `Seat ${seatId} not found`
        };
    }
    
    // Check if seat is booked
    if (seat.status === SEAT_STATUS.BOOKED) {
        return {
            success: false,
            message: `Cannot release booked seat ${seatId}`
        };
    }
    
    // Check if seat is not locked or locked by different user (unless auto-release)
    if (!isAutoRelease && (seat.status !== SEAT_STATUS.LOCKED || seat.lockedBy !== userId)) {
        return {
            success: false,
            message: `Cannot release seat ${seatId}. Seat is not locked by you`
        };
    }
    
    // Clear the timeout
    if (seat.lockTimeout) {
        clearTimeout(seat.lockTimeout);
        seat.lockTimeout = null;
    }
    
    // Release the seat
    seat.status = SEAT_STATUS.AVAILABLE;
    seat.lockedBy = null;
    seat.lockedAt = null;
    
    const message = isAutoRelease 
        ? `Seat ${seatId} lock expired and was automatically released`
        : `Seat ${seatId} released successfully`;
    
    if (isAutoRelease) {
        console.log(`🔓 ${message}`);
    }
    
    return {
        success: true,
        message: message,
        data: {
            seatId: seat.id,
            status: seat.status
        }
    };
}

/**
 * Get seats by user (locked or booked)
 */
function getSeatsByUser(userId) {
    const userSeats = Array.from(seats.values())
        .filter(seat => seat.lockedBy === userId || seat.bookedBy === userId)
        .map(seat => ({
            id: seat.id,
            row: seat.row,
            number: seat.number,
            status: seat.status,
            lockedAt: seat.lockedAt,
            bookedAt: seat.bookedAt
        }));
    
    return userSeats;
}

/**
 * Get system statistics
 */
function getSystemStats() {
    const stats = {
        total: seats.size,
        available: 0,
        locked: 0,
        booked: 0
    };
    
    seats.forEach(seat => {
        stats[seat.status]++;
    });
    
    return stats;
}

module.exports = {
    SEAT_STATUS,
    initializeSeats,
    getAllSeats,
    getSeatById,
    lockSeat,
    confirmBooking,
    releaseSeat,
    getSeatsByUser,
    getSystemStats
};