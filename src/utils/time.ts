export const addMinutes = (minutes: number) => new Date(Date.now() + minutes * 60 * 1000);

export const addHours = (hours: number) => new Date(Date.now() + hours * 60 * 60 * 1000);

export const secondsUntil = (future: number) => Math.max(0, Math.floor((future - Date.now()) / 1000));

export const expiryToSeconds = (value: string | number): number => {
  if (typeof value === 'number') return value;
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) return 3600; // default 1h fallback
  const amount = Number(match[1]);
  const unit = match[2];
  switch (unit) {
    case 's':
      return amount;
    case 'm':
      return amount * 60;
    case 'h':
      return amount * 60 * 60;
    case 'd':
      return amount * 60 * 60 * 24;
    default:
      return 3600;
  }
};

