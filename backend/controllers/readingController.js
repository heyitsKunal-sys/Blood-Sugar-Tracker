import pool from "../config/db.js";
import { validateReading } from "../utils/validateReading.js";
import { clearReportCache } from "../utils/reportCache.js";

// ADD READING
export const addReading = async (req, res) => {
    try {
        const { date, slot, value } = req.body || {};
        const userId = req.userId;

        const error = validateReading(date, slot, value);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        // Fetch existing readings
        const existing = await pool.query(
            `SELECT slot FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, date]
        );

        // Check daily limit
        if (existing.rows.length >= 4) {
            return res.status(400).json({
                message: "You can add only 4 readings per day."
            });
        }

        // Check duplicate slot
        const duplicate = existing.rows.some(
            (reading) => reading.slot === slot
        );

        if (duplicate) {
            return res.status(409).json({
                message: `A reading for ${slot} already exists for this date.`
            });
        }

        // Insert reading
        const result = await pool.query(
            `INSERT INTO readings (user_id, reading_date, slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [userId, date, slot, value]
        );

        // Clear Redis cache
        await clearReportCache(userId);

        res.status(201).json({
            message: "Reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this slot."
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


// GET READINGS
export const getReadings = async (req, res) => {
    try {
        const userId = req.userId;

        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 20);

        if (
            !Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                message: "Invalid page or limit. Limit must be between 1 and 100."
            });
        }

        const offset = (page - 1) * limit;

        if (!Number.isSafeInteger(offset)) {
            return res.status(400).json({
                message: "Page number is too large."
            });
        }

        // Count total readings
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM readings
             WHERE user_id = $1`,
            [userId]
        );

        const total = countResult.rows[0].total;

        // Fetch paginated readings
        const result = await pool.query(
            `SELECT id, reading_date::text, slot, value
             FROM readings
             WHERE user_id = $1
             ORDER BY readings.reading_date DESC, id DESC
             LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );

        res.status(200).json({
            count: result.rows.length,

            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                hasNextPage: offset + limit < total,
                hasPreviousPage: page > 1
            },

            readings: result.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

// DELETE READING
export const deleteReading = async (req, res) => {
    try {
        const userId = req.userId;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        // Clear Redis cache
        await clearReportCache(userId);

        res.status(200).json({
            message: "Reading deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};


// EDIT READING
export const editReading = async (req, res) => {
    try {
        const userId = req.userId;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        const { date, slot, value } = req.body || {};

        if (
            date === undefined &&
            slot === undefined &&
            value === undefined
        ) {
            return res.status(400).json({
                message: "Please provide a field to update."
            });
        }

        // Find existing reading
        const existing = await pool.query(
            `SELECT reading_date::text, slot, value
             FROM readings
             WHERE id = $1 AND user_id = $2`,
            [id, userId]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        const oldReading = existing.rows[0];

        // Use old values for missing fields
        const newDate = date === undefined
            ? oldReading.reading_date
            : date;

        const newSlot = slot === undefined
            ? oldReading.slot
            : slot;

        const newValue = value === undefined
            ? oldReading.value
            : value;

        // Validate updated reading
        const error = validateReading(newDate, newSlot, newValue);

        if (error) {
            return res.status(400).json({
                message: error
            });
        }

        // Update reading
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = COALESCE($1, reading_date),
                 slot = COALESCE($2, slot),
                 value = COALESCE($3, value)
             WHERE id = $4 AND user_id = $5
             RETURNING id, reading_date::text, slot, value`,
            [date, slot, value, id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        // Clear Redis cache
        await clearReportCache(userId);

        res.status(200).json({
            message: "Reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading already exists for this slot and date."
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Internal server error"
        });
    }
};