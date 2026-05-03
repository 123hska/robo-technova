// Local development configuration
// This file helps make the project work better on local machines

export const localConfig = {
  // Port configuration for local development
  port: process.env.PORT || 5000,
  
  // Host configuration - use localhost for local development
  host: process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost',
  
  // Environment detection
  isLocal: process.env.REPL_ID === undefined,
  isReplit: process.env.REPL_ID !== undefined,
  
  // Development settings
  development: {
    hotReload: true,
    openBrowser: true,
  }
};