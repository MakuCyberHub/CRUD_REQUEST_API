import { HttpStatus } from '@nestjs/common';

export class ApiResponse<T> {
  success: boolean;
  status: string;
  statusCode: number;
  data?: T;

  constructor(success: boolean, status: string, statusCode: number, data?: T) {
    this.success = success;
    this.status = status;
    this.statusCode = statusCode;
    this.data = data;
  }

  static success<T>(data: T) {
    return new ApiResponse<T>(true, 'success', HttpStatus.OK, data);
  }
}
