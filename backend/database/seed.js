import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { clearReportCache } from "../utils/reportCache.js";

const seedDatabase = async () => {
    const client = await pool.connect();

    try {
        const name = "Demo User";
        const email = "demo@sweety.example";
        const password = process.env.DEMO_PASSWORD;

        if (!password || password.length < 8 || Buffer.byteLength(password) > 72) {
            throw new Error("Set a valid DEMO_PASSWORD in .env");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await client.query("BEGIN");

        // Create demo user
        const result = await client.query(
            `INSERT INTO users (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO NOTHING
             RETURNING id`,
            [name, email, hashedPassword]
        );

        let userId;

        if (result.rows.length > 0) {
            userId = result.rows[0].id;
        } else {
            const existing = await client.query(
                `SELECT id, password_hash
                 FROM users
                 WHERE email = $1`,
                [email]
            );

            const user = existing.rows[0];

            const matches = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!matches) {
                throw new Error("Demo account exists with a different password.");
            }

            userId = user.id;
        }

        // Generate sample readings
        const readings = await client.query(
            `INSERT INTO readings
                (user_id, reading_date, slot, value)

             SELECT
                $1,
                day::date,
                slot,
                FLOOR(RANDOM() * 101 + 80)::int

             FROM generate_series(
                DATE_TRUNC(
                    'month',
                    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'
                ) - INTERVAL '1 month',

                (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date,

                INTERVAL '1 day'
             ) AS day

             CROSS JOIN (
                VALUES
                    ('morning'),
                    ('breakfast'),
                    ('lunch'),
                    ('dinner')
             ) AS slots(slot)

             ON CONFLICT (user_id, reading_date, slot)
             DO NOTHING`,
            [userId]
        );

        await client.query("COMMIT");

        await clearReportCache(userId);

        console.log("Database seeded successfully");
        console.log("Demo email:", email);
        console.log("Readings inserted:", readings.rowCount);

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {
        client.release();
    }
};

seedDatabase()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());