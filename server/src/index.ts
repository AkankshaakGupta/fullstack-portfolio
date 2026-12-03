
import { createApp } from "./app.js";

import { appConfig } from "./config/appConfig.js";

// Create configured Express application

const app = createApp();

// Read server configuration

const {
  port: PORT,
  host: HOST,
} = appConfig;

// Start network listener

app.listen(PORT, HOST, () => {
  console.log(
    `Server running at http://${HOST}:${PORT}`
  );
});
