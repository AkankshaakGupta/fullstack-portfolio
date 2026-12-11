
export const RESILIENCE_CONFIG = {
  http: {
    headersTimeout: 10_000,
    requestTimeout: 20_000,
    keepAliveTimeout: 5_000,
    connectionsCheckingInterval: 1_000,
  },

  database: {
    connectTimeoutMS: 3_000,
    waitQueueTimeoutMS: 2_000,
    socketTimeoutMS: 5_000,
  },

  readinessTimeoutMs: 2_000,

  shutdownTimeoutMs: 15_000,
} as const;
