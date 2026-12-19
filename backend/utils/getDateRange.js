export const getDateRange = (date, type) => {
  const [year, month] = date.split("-").map(Number);

  let startDate;
  let endDate;

  if (type === "daily") {
    startDate = date;
    endDate = date;
  }

  if (type === "mtd") {
    startDate = `${date.slice(0, 7)}-01`;
    endDate = date;
  }

  if (type === "monthly") {
    startDate = new Date(Date.UTC(year, month - 2, 1))
      .toISOString()
      .slice(0, 10);

    endDate = new Date(Date.UTC(year, month - 1, 0))
      .toISOString()
      .slice(0, 10);
  }

  return { startDate, endDate };
};