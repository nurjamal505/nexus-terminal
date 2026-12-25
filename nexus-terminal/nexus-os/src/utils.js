export const MAX_OUTPUT = 5000;
export const line = (text, cls = '') => ({ text, cls });
export const clip = (s) => s.length > MAX_OUTPUT ? s.slice(0, MAX_OUTPUT) + '\n[output truncated]' : s;
export const uptime = (ms) => new Date(ms).toISOString().slice(11, 19);
