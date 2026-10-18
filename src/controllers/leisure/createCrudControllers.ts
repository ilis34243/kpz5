import { NextFunction, Request, Response } from 'express';

import { CrudService, UnknownForeignKeyError } from 'services/leisure/CrudService';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const toCustomError = (err: any, resourceName: string, action: string): CustomError => {
  if (err instanceof UnknownForeignKeyError) {
    const errorsValidation: ErrorValidation[] = [{ [err.bodyField]: err.message }];
    return new CustomError(400, 'Validation', err.message, null, null, errorsValidation);
  }

  if (err.code === '23505') {
    return new CustomError(
      409,
      'Validation',
      `Can't ${action} ${resourceName}: a record with the same unique value already exists.`,
      null,
      err,
    );
  }

  if (err.code === '23503') {
    return new CustomError(
      409,
      'Validation',
      `Can't ${action} ${resourceName}: other records still reference it.`,
      null,
      err,
    );
  }

  return new CustomError(400, 'Raw', `Can't ${action} ${resourceName}.`, null, err);
};

const notFound = (resourceName: string, id: string): CustomError =>
  new CustomError(404, 'General', `${resourceName} with id:${id} not found.`, [`${resourceName} not found.`]);

export const createCrudControllers = <T>(service: CrudService<T>) => {
  const { resourceName } = service;

  const list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const records = await service.list();
      res.customSuccess(200, `List of ${resourceName.toLowerCase()}s.`, records);
    } catch (err) {
      return next(toCustomError(err, resourceName, 'retrieve'));
    }
  };

  const show = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      const record = await service.show(id);
      if (!record) {
        return next(notFound(resourceName, id));
      }
      res.customSuccess(200, `${resourceName} found.`, record);
    } catch (err) {
      return next(toCustomError(err, resourceName, 'retrieve'));
    }
  };

  const create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const record = await service.create(req.body);
      res.customSuccess(201, `${resourceName} successfully created.`, record);
    } catch (err) {
      return next(toCustomError(err, resourceName, 'create'));
    }
  };

  const edit = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      const record = await service.update(id, req.body);
      if (!record) {
        return next(notFound(resourceName, id));
      }
      res.customSuccess(200, `${resourceName} successfully saved.`, record);
    } catch (err) {
      return next(toCustomError(err, resourceName, 'update'));
    }
  };

  const destroy = async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    try {
      const record = await service.remove(id);
      if (!record) {
        return next(notFound(resourceName, id));
      }
      res.customSuccess(200, `${resourceName} successfully deleted.`, record);
    } catch (err) {
      return next(toCustomError(err, resourceName, 'delete'));
    }
  };

  return { list, show, create, edit, destroy };
};
