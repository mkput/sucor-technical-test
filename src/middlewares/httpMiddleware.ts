import Logger from '$pkg/logger';
import { initHttpTracerData, tracerStorage } from '$pkg/logger/tracer';
import { NextFunction, Request, Response } from 'express';
import loggableRoutes from './loggableRoutes.json';

export function shouldLogRequest(path: string) {
    const pathWithoutQuery = path.split('?')[0];
    const shouldLog = loggableRoutes.loggableRoutes.some((pattern: string) => new RegExp(pattern).test(pathWithoutQuery));
    return shouldLog;
}

export async function httpLogger(req: Request, res: Response, next: NextFunction) {
    if (!shouldLogRequest(req.path)) {
        next();
        return;
    }

    const tracerData = initHttpTracerData(req);

    await tracerStorage.run(tracerData, async () => {
        Logger.info('Request started', {
            method: tracerData.method,
            url: tracerData.url,
            timestamp: new Date().toISOString()
        });

        next();

        res.on('finish', () => {
            const duration = Date.now() - tracerData.startTime;
            Logger.info('Request completed', {
                method: tracerData.method,
                url: tracerData.url,
                duration: `${duration}ms`,
                timestamp: new Date().toISOString()
            });
        });
    });
}
