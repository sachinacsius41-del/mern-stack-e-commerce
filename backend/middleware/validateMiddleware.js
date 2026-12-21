
import ApiError from '../utils/ApiError.js';

export const validate = (schema) => (req, res, next) => {
  const payload = {
    body: req.body,
    params: req.params,
    query: req.query,
  };

  const result = schema.safeParse(payload);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    return next(
      new ApiError(400, 'Validation failed.', errors)
    );
  }

  req.validated = result.data;
  next();
};
