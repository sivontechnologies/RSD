import { createApp } from './app';
import { env } from './config/env';
import { getDatabase } from './db/connection';

// Initialize SQLite database & schema before accepting traffic
getDatabase();

const app = createApp();

app.listen(env.port, () => {
  console.log(
    `\n  ✦ Rawat Studio Backend API running at http://localhost:${env.port}`
  );
});
