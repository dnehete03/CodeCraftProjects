export interface GlobalError {
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;
  stack?: string;
}
