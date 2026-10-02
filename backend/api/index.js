import '../config/loadEnv.js'; // shared env loader — works regardless of CWD
import app from '../app.js';

// Export the Express app as a serverless function
export default app;
