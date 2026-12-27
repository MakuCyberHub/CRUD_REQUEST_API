import { HttpStatus } from '@nestjs/common';

export class ApiResponse<T> {
  success: boolean;
  status: string;
  message: string;
  statusCode: number;
  data?: T;

  constructor(
    success: boolean,
    status: string,
    message: string,
    statusCode: number,
    data?: T,
  ) {
    this.success = success;
    this.status = status;
    this.message = message;
    this.statusCode = statusCode;
    this.data = data;
  }

  static success<T>(message: string, data: T) {
    return new ApiResponse<T>(true, 'success', message, HttpStatus.OK, data);
  }

  static created<T>(message: string, data: T) {
    return new ApiResponse<T>(
      true,
      'success',
      message,
      HttpStatus.CREATED,
      data,
    );
  }
}
