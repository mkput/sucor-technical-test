import { CacheInstance } from "$pkg/cache"
import { NextFunction, Request, Response } from "express"

/**
 * Sliding Window Log rate limiter — implemented from scratch using Redis sorted sets.
 *
 * Algorithm:
 *  1. Each request timestamp (ms) is stored as a member in a Redis sorted set.
 *  2. On every request, entries older than (now - window_ms) are purged.
 *  3. If the remaining count >= limit → reject with 429.
 *  4. Otherwise, record this request and proceed.
 *
 * The entire check-and-record sequence runs inside a Lua script to guarantee
 * atomicity — no race conditions even under high concurrency.
 *
 * Redis key schema: rate_limit:{namespace}:{userId}
 */

// Lua script — executed atomically on the Redis server.
// KEYS[1]  = sorted set key
// ARGV[1]  = current timestamp in ms (string)
// ARGV[2]  = window size in ms (string)
// ARGV[3]  = max requests allowed in the window (string)
//
// Returns: [current_count, ttl_ms]
//   current_count > limit  → request rejected (caller checks)
//   current_count <= limit → request allowed, entry recorded
const SLIDING_WINDOW_SCRIPT = `
local key        = KEYS[1]
local now        = tonumber(ARGV[1])
local window_ms  = tonumber(ARGV[2])
local limit      = tonumber(ARGV[3])
local cutoff     = now - window_ms

-- 1. Remove all log entries outside the current window
redis.call('ZREMRANGEBYSCORE', key, '-inf', cutoff)

-- 2. Count how many requests remain inside the window
local count = tonumber(redis.call('ZCARD', key))

-- 3. Reject if the limit is already reached
if count >= limit then
    local oldest = tonumber(redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')[2])
    local retry_after = oldest and math.ceil((oldest + window_ms - now)) or window_ms
    return {count, retry_after}
end

-- 4. Record this request — member is "now:random" to handle same-ms bursts
local member = now .. ':' .. math.random(0, 999999)
redis.call('ZADD', key, now, member)

-- 5. Set the key TTL to the window duration so Redis self-cleans idle keys
redis.call('PEXPIRE', key, window_ms)

return {count + 1, -1}
`

/**
 * Factory that returns an Express middleware enforcing the sliding window limit.
 *
 * @param limit         Maximum number of requests allowed per user per window.
 * @param windowSeconds Length of the sliding window in seconds.
 * @param namespace     Prefix for the Redis key — use different values per endpoint.
 */
export function slidingWindowRateLimit(
    limit: number,
    windowSeconds: number,
    namespace = "default"
) {
    const windowMs = windowSeconds * 1000

    return async function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
        // User identifier from the JWT payload (set by checkJwt middleware)
        const userId: string = res.locals.jwtPayload?.id ?? req.ip ?? "anonymous"
        const key = `rate_limit:${namespace}:${userId}`

        try {
            const client = CacheInstance.getInstance().client

            const result = (await client.eval(
                SLIDING_WINDOW_SCRIPT,
                1,       // number of KEYS
                key,     // KEYS[1]
                String(Date.now()),     // ARGV[1]
                String(windowMs),       // ARGV[2]
                String(limit)           // ARGV[3]
            )) as [number, number]

            const [currentCount, retryAfterMs] = result
            const remaining = Math.max(0, limit - currentCount)
            const resetAt = Math.ceil((Date.now() + windowMs) / 1000) // Unix timestamp

            res.setHeader("X-RateLimit-Limit", limit)
            res.setHeader("X-RateLimit-Remaining", remaining)
            res.setHeader("X-RateLimit-Reset", resetAt)

            if (retryAfterMs !== -1) {
                const retryAfterSeconds = Math.ceil(retryAfterMs / 1000)
                res.setHeader("Retry-After", retryAfterSeconds)
                return res.status(429).json({
                    content: null,
                    message: "Too Many Requests",
                    errors: [`Rate limit exceeded. Retry after ${retryAfterSeconds} second(s).`],
                })
            }

            next()
        } catch {
            // Redis failure must not block legitimate traffic
            next()
        }
    }
}
