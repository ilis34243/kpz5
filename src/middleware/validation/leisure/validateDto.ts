import { NextFunction, Request, Response } from 'express';

import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

export const validateDto =
  (validate: (body: Record<string, unknown>) => ErrorValidation[], action: 'Create' | 'Update', resourceName: string) =>
  async (req: Request, res: Response, next: NextFunction): Promise<unknown> => {
    const errorsValidation = validate(req.body ?? {});

    if (errorsValidation.length !== 0) {
      const customError = new CustomError(
        400,
        'Validation',
        `${resourceName} ${action.toLowerCase()} validation error`,
        null,
        null,
        errorsValidation,
      );
      return next(customError);
    }

    return next();
  };
