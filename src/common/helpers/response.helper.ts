import { Injectable } from '@nestjs/common';
import { Response } from 'express';

export interface ApiResponseData {
  status: number;
  statusText: boolean;
  message: string;
  data?: any;
  token?: string;
}

@Injectable()
export class ResponseHelper {
  /**
   * Sends a standardized response
   * @param res - Express response object
   * @param statusCode - HTTP status code
   * @param statusText - Success/failure boolean
   * @param message - Response message
   * @param data - Response data (optional)
   * @param token - Auth token (optional)
   */
  async responseHandler(
    res: Response,
    statusCode: number,
    statusText: boolean,
    message: string,
    data?: any,
    token?: string,
  ): Promise<void> {
    const response: ApiResponseData = {
      status: statusCode,
      statusText,
      message,
    };

    if (data !== undefined) {
      response.data = data;
    }

    if (token) {
      response.token = token;
    }

    res.status(statusCode).json(response);
  }

  /**
   * Success response helper
   */
  success(
    res: Response,
    message: string,
    data?: any,
    token?: string,
  ): Promise<void> {
    return this.responseHandler(res, 200, true, message, data, token);
  }

  /**
   * Created response helper
   */
  created(
    res: Response,
    message: string,
    data?: any,
    token?: string,
  ): Promise<void> {
    return this.responseHandler(res, 201, true, message, data, token);
  }

  /**
   * Bad request response helper
   */
  badRequest(res: Response, message: string, data?: any): Promise<void> {
    return this.responseHandler(res, 400, false, message, data);
  }

  /**
   * Unauthorized response helper
   */
  unauthorized(res: Response, message: string): Promise<void> {
    return this.responseHandler(res, 401, false, message);
  }

  /**
   * Forbidden response helper
   */
  forbidden(res: Response, message: string): Promise<void> {
    return this.responseHandler(res, 403, false, message);
  }

  /**
   * Not found response helper
   */
  notFound(res: Response, message: string): Promise<void> {
    return this.responseHandler(res, 404, false, message);
  }

  /**
   * Internal server error response helper
   */
  serverError(res: Response, message: string): Promise<void> {
    return this.responseHandler(res, 500, false, message);
  }
}

export default new ResponseHelper();
