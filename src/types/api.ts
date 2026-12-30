export type PageQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
};

export type ApiErrorDetails = {
  code: string;
  message: string;
  details?: unknown;
};
