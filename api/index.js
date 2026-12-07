// Single Vercel deployment entry point.
//
// The Express app in server/src/app.js stays the only source of truth for the API;
// this file just exposes it at /api so the client's relative "/api" base URL keeps
// working on the deployed domain without any separate backend host.
import app from '../server/src/app.js';

export default app;
