const express = require('express');
const router = express.Router();

const {
    getAllSeats,
    getSeatById,
    lockSeat,
    confirmBooking,
    releaseSeat,
    getSeatsByUser,
    getSystemStats
} = require('../models/seatModel');

/**
 * GET /api/seats
 * Get all seats with their current status
 */
router.get('/', (req, res) => {
    try {
        const seats = getAllSeats();
        const stats = getSystemStats();
        
        res.json({
            success: true,
            message: 'Seats retrieved successfully',
            data: {
                seats: seats,
                statistics: stats
            }
        });
    } catch (error) {
        console.error('Error getting seats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve seats'
        });
    }
});

/**
 * GET /api/seats/system/stats
 * Get system statistics
 */
router.get('/system/stats', (req, res) => {
    try {
        const stats = getSystemStats();
        
        res.json({
            success: true,
            message: 'System statistics retrieved successfully',
            data: stats
        });
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve system statistics'
        });
    }
});

/**
 * GET /api/seats/user/:userId
 * Get all seats locked or booked by a specific user
 */
router.get('/user/:userId', (req, res) => {
    try {
        const { userId } = req.params;
        
        if (!userId || userId.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid userId is required'
            });
        }
        
        const userSeats = getSeatsByUser(userId.trim());
        
        res.json({
            success: true,
            message: `Seats for user ${userId} retrieved successfully`,
            data: {
                userId: userId.trim(),
                seats: userSeats,
                count: userSeats.length
            }
        });
    } catch (error) {
        console.error('Error getting user seats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve user seats'
        });
    }
});

/**
 * GET /api/seats/:seatId
 * Get specific seat details
 */
router.get('/:seatId', (req, res) => {
    try {
        const { seatId } = req.params;
        const seat = getSeatById(seatId);
        
        if (!seat) {
            return res.status(404).json({
                success: false,
                message: `Seat ${seatId} not found`
            });
        }
        
        res.json({
            success: true,
            message: 'Seat details retrieved successfully',
            data: {
                id: seat.id,
                row: seat.row,
                number: seat.number,
                status: seat.status,
                lockedBy: seat.lockedBy,
                bookedBy: seat.bookedBy,
                lockedAt: seat.lockedAt,
                bookedAt: seat.bookedAt
            }
        });
    } catch (error) {
        console.error('Error getting seat:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve seat details'
        });
    }
});

/**
 * POST /api/seats/:seatId/lock
 * Lock a seat temporarily
 */
router.post('/:seatId/lock', (req, res) => {
    try {
        const { seatId } = req.params;
        const { userId } = req.body;
        
        // Validate input
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'userId is required in request body'
            });
        }
        
        if (typeof userId !== 'string' || userId.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'userId must be a non-empty string'
            });
        }
        
        const result = lockSeat(seatId, userId.trim());
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(409).json(result); // Conflict status for seat already locked/booked
        }
    } catch (error) {
        console.error('Error locking seat:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to lock seat'
        });
    }
});

/**
 * POST /api/seats/:seatId/confirm
 * Confirm booking for a locked seat
 */
router.post('/:seatId/confirm', (req, res) => {
    try {
        const { seatId } = req.params;
        const { userId } = req.body;
        
        // Validate input
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'userId is required in request body'
            });
        }
        
        if (typeof userId !== 'string' || userId.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'userId must be a non-empty string'
            });
        }
        
        const result = confirmBooking(seatId, userId.trim());
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(409).json(result);
        }
    } catch (error) {
        console.error('Error confirming booking:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to confirm booking'
        });
    }
});

/**
 * POST /api/seats/:seatId/release
 * Release a locked seat
 */
router.post('/:seatId/release', (req, res) => {
    try {
        const { seatId } = req.params;
        const { userId } = req.body;
        
        // Validate input
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'userId is required in request body'
            });
        }
        
        if (typeof userId !== 'string' || userId.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'userId must be a non-empty string'
            });
        }
        
        const result = releaseSeat(seatId, userId.trim());
        
        if (result.success) {
            res.status(200).json(result);
        } else {
            res.status(409).json(result);
        }
    } catch (error) {
        console.error('Error releasing seat:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to release seat'
        });
    }
});

module.exports = router;