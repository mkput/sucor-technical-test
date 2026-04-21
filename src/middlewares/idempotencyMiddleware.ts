import { response_bad_request } from "$utils/response.utils"
import * as Cache from "$pkg/cache/method"
import { NextFunction, Request, Response } from "express"

const IDEMPOTENCY_TTL_SECONDS = 86_400 // 24 hours

interface CachedResponse {
    statusCode: number
    body: unknown
}

/**
 * Middleware that enforces idempotency via the `Idempotency-Key` request header.
 *
 * - First request with a given key: processes normally and caches the response in Redis.
 * - Subsequent requests with the same key: returns the cached response immediately
 *   without touching any business logic or database, with `X-Idempotent-Replayed: true`.
 * - Requests without the header: rejected with 400.
 */
export async function idempotency(req: Request, res: Response, next: NextFunction) {
    const idempotencyKey = req.headers["idempotency-key"] as string | undefined

    if (!idempotencyKey) {
        return response_bad_request(res, "Idempotency-Key header is required")
    }

    const cacheKey = `idempotency:${idempotencyKey}`

    const cached = await Cache.get<CachedResponse>(cacheKey)
    if (cached) {
        res.setHeader("X-Idempotent-Replayed", "true")
        return res.status(cached.statusCode).json(cached.body)
    }

    // Intercept res.json to capture and store the response before it's sent
    const originalJson = res.json.bind(res)
    res.json = (body: unknown) => {
        Cache.set<CachedResponse>(
            cacheKey,
            { statusCode: res.statusCode, body },
            { ttl: IDEMPOTENCY_TTL_SECONDS }
        ).catch(() => {
            // Cache failure must not break the response
        })
        return originalJson(body)
    }

    next()
}
