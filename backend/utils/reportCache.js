import redis from "../config/redis.js";

export const getCachedReport = async (userId, type, date) => {
  try {
    const key = `reports:${userId}:${type}`;

    const cached = await redis.get(key);

    if (cached && cached.date === date) {
      console.log("CACHE HIT");

      return cached.report;
    }

    console.log("CACHE MISS");

    return null;

  } catch (error) {
    console.error("Redis read failed");

    return null;
  }
};

export const saveReportCache = async (
  userId,
  type,
  date,
  report
) => {
  try {
    const key = `reports:${userId}:${type}`;

    await redis.set(
      key,
      { date, report },
      { ex: 300 }
    );

    console.log("REPORT CACHED");

  } catch (error) {
    console.error("Redis write failed");
  }
};

export const clearReportCache = async (userId) => {
  try {
    await redis.del(
      `reports:${userId}:daily`,
      `reports:${userId}:mtd`,
      `reports:${userId}:monthly`
    );

    console.log("CACHE CLEARED");

  } catch (error) {
    console.error("Redis invalidation failed");
  }
};