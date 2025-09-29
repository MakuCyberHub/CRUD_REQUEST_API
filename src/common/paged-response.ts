import { HttpStatus } from '@nestjs/common';

export class PagedApiResponse<T> {
  success: boolean;
  status: string;
  statusCode: number;
  data?: T[];
  page?: number;
  limit?: number;
  totalItems?: number;
  isLastPage?: boolean;

  constructor(
    success: boolean,
    status: string,
    statusCode: number,
    data?: T[],
    page?: number,
    limit?: number,
    totalItems?: number,
    isLastPage?: boolean,
  ) {
    this.success = success;
    this.status = status;
    this.statusCode = statusCode;
    this.data = data;
    this.page = page;
    this.limit = limit;
    this.totalItems = totalItems;
    this.isLastPage = isLastPage;
  }

  static success<T>(
    data: T[],
    page: number,
    limit: number,
    totalItems: number,
    isLastPage: boolean,
  ): PagedApiResponse<T> {
    return new PagedApiResponse<T>(
      true,
      'success',
      HttpStatus.OK,
      data,
      page,
      limit,
      totalItems,
      isLastPage,
    );
  }
}
