const rupees = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export const money = (amount) => (Number(amount) > 0 ? `₹${rupees.format(amount)}` : 'Free');

export const day = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric' });
export const month = (date) => new Date(date).toLocaleDateString('en-IN', { month: 'short' });
export const weekday = (date) => new Date(date).toLocaleDateString('en-IN', { weekday: 'long' });

export const longDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

export const dateRange = (start, end) =>
  !end || new Date(start).toDateString() === new Date(end).toDateString()
    ? longDate(start)
    : `${longDate(start)} to ${longDate(end)}`;

export const spotsLeft = (t) => Math.max(0, t.capacity - t.registered);

export const prizeTotal = (t) => Object.values(t.prizes).reduce((sum, p) => sum + (Number(p) || 0), 0);

// yyyy-mm-dd in the visitor's own time zone, for date inputs
export const inputDate = (date) => {
  const d = new Date(date);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
