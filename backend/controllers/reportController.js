import pool from "../config/db.js";
import { getDateRange } from "../utils/getDateRange.js";

import {
  getCachedReport,
  saveReportCache
} from "../utils/reportCache.js";

export const getReport = async (req, res) => {
  try {
    const userId = req.userId;
    const { date, type } = req.query;

    const validTypes = ["daily", "mtd", "monthly"];

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid report type."
      });
    }

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        message: "Please enter a valid date."
      });
    }

    const { startDate, endDate } = getDateRange(date, type);
    const cachedReport = await getCachedReport(
      userId,
      type,
      date
    );

    if (cachedReport) {
      return res.status(200).json(cachedReport);
    }

    const result = await pool.query(
      `SELECT
         MAX(value) AS highest,
         MIN(value) AS lowest,
         ROUND(AVG(value), 1)::float AS average,
         COUNT(*)::int AS count
       FROM readings
       WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
      [userId, startDate, endDate]
    );

    const summary = result.rows[0];

    const report = {
      type,
      startDate,
      endDate,
      summary
    };

    if (type === "daily") {
      const dailyReadings = await pool.query(
        `SELECT id, slot, value
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2
         ORDER BY CASE slot
           WHEN 'morning' THEN 1
           WHEN 'breakfast' THEN 2
           WHEN 'lunch' THEN 3
           WHEN 'dinner' THEN 4
         END`,
        [userId, date]
      );

      report.readings = dailyReadings.rows;
    }
    if (type !== "daily") {
      const trends = await pool.query(
        `SELECT
       reading_date::text AS date,
       ROUND(AVG(value), 1)::float AS average
     FROM readings
     WHERE user_id = $1
     AND reading_date BETWEEN $2 AND $3
     GROUP BY reading_date
     ORDER BY reading_date ASC`,
        [userId, startDate, endDate]
      );

      report.trends = trends.rows;
    }

    if (summary.count === 0) {
      report.message = "No readings found for this period.";
    }
    await saveReportCache(userId, type, date, report);

    res.status(200).json(report);

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Internal server error"
    });
  }
};