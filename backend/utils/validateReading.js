export const validateReading = (date, slot, value) => {

  if (value === undefined || value === null || value === "") {
    return "Please enter a glucose value.";
  }

  if (!Number.isInteger(value) || value < 40 || value > 600) {
    return "Enter a whole number between 40 and 600 mg/dl.";
  }

  const validSlots = ["morning", "breakfast", "lunch", "dinner"];

  if (!validSlots.includes(slot)) {
    return "Please select a valid time slot.";
  }

  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  ) {
    return "Please enter a valid date.";
  }

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata"
  });

  if (date > today) {
    return "Date cannot be in the future.";
  }

  return null;
};