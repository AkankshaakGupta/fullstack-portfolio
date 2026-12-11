
export type RateLimitRule = Readonly<{
  windowMs: number;
  limit: number;
}>;

export type RateLimitConfig = Readonly<{
  projects: RateLimitRule;
  contact: RateLimitRule;
}>;

export const DEFAULT_RATE_LIMITS: RateLimitConfig = {
  projects: {
    windowMs: 60 * 1000,
    limit: 100,
  },

  contact: {
    windowMs: 15 * 60 * 1000,
    limit: 5,
  },
};