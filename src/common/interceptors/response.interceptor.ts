import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Helpers } from '../helpers';

interface RequestWithMetadata extends Request {
  method: string;
  originalUrl: string;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<RequestWithMetadata>();
    const response = ctx.getResponse<Response>();
    const statusCode: number = response.statusCode || HttpStatus.OK;

    const action = `${request.method} ${request.originalUrl}`;

    return next.handle().pipe(
      map((data: unknown) => {
        // If the data already has a standard structure (like an error from a filter), leave it alone
        if (
          data &&
          typeof data === 'object' &&
          'statusCode' in (data as Record<string, unknown>)
        ) {
          return data;
        }

        const dataObj = data as Record<string, unknown> | null;

        // If handler returns a paginated structure { data, meta },
        // flatten it so clients receive `data` directly (no data.data).
        const isPaginatedShape =
          dataObj !== null && 'data' in dataObj && 'meta' in dataObj;

        if (isPaginatedShape) {
          const payload = dataObj as {
            message?: string;
            data: unknown;
            meta?: Record<string, unknown>;
          };
          return Helpers.sendJson(
            statusCode,
            null,
            payload?.message || 'Request completed successfully',
            action,
            payload.data ?? null,
            payload.meta ?? undefined,
          );
        }

        // Plain object: use string `message` for the envelope only, not duplicated in `data`
        if (
          dataObj &&
          !Array.isArray(dataObj) &&
          'message' in dataObj &&
          typeof dataObj.message === 'string'
        ) {
          const { message: envelopeMessage, ...rest } = dataObj as {
            message: string;
            [key: string]: unknown;
          };
          const restKeys = Object.keys(rest);
          return Helpers.sendJson(
            statusCode,
            null,
            envelopeMessage,
            action,
            restKeys.length > 0 ? rest : null,
          );
        }

        // Success — Standard Structure
        return Helpers.sendJson(
          statusCode,
          null,
          (dataObj?.message as string) || 'Request completed successfully',
          action,
          data ?? null,
        );
      }),
    );
  }
}
