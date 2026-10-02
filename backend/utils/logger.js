const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel = process.env.LOG_LEVEL 
  ? (LOG_LEVELS[process.env.LOG_LEVEL.toLowerCase()] ?? 1)
  : (process.env.NODE_ENV === 'production' ? 1 : 0);

function formatMessage(level, message, ...args) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
}

export const logger = {
  debug: (message, ...args) => {
    if (currentLevel <= LOG_LEVELS.debug) {
      console.debug(formatMessage('debug', message), ...args);
    }
  },
  info: (message, ...args) => {
    if (currentLevel <= LOG_LEVELS.info) {
      console.log(formatMessage('info', message), ...args);
    }
  },
  warn: (message, ...args) => {
    if (currentLevel <= LOG_LEVELS.warn) {
      console.warn(formatMessage('warn', message), ...args);
    }
  },
  error: (message, ...args) => {
    if (currentLevel <= LOG_LEVELS.error) {
      console.error(formatMessage('error', message), ...args);
    }
  },
};

export default logger;
