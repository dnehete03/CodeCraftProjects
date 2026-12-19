import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '@codecraft/shared';

export const notFound = (req: Request, res: Response<ApiResponse<null>>, next: NextFunction) => {
  res.status(404).json({
    success: false,
    error: `Not Found - ${req.originalUrl}`,
  });
};
