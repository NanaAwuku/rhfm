export interface ResourceResponse<T> {
  data: T;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  meta: {
    current_page: number;
    from: number | null;
    last_page: number;
    path: string;
    per_page: number;
    to: number | null;
    total: number;
  };
}

export interface ValidationErrorResponse {
  message: string;
  errors: Record<string, string[]>;
}

export interface ErrorResponse {
  message: string;
}

export type FieldErrors = Record<string, string[]>;

export interface ListParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort?: string;
  [key: string]: string | number | boolean | undefined;
}
