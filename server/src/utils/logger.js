const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const currentLevel = levels[process.env.LOG_LEVEL || 'info'] ?? levels.info;

function write(level, message, meta = {}) {
  if (levels[level] > currentLevel) return;
  const line = JSON.stringify({
    level,
    time: new Date().toISOString(),
    msg: message,
    ...meta,
  });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  error: (msg, meta) => write('error', msg, meta),
  warn: (msg, meta) => write('warn', msg, meta),
  info: (msg, meta) => write('info', msg, meta),
  http: (msg, meta) => write('http', msg, meta),
  debug: (msg, meta) => write('debug', msg, meta),
};

export default logger;
