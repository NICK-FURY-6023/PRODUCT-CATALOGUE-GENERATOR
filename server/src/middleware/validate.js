import { body, param, query, validationResult } from 'express-validator';

const codeRules = (name) =>
  body(name)
    .optional()
    .isString()
    .trim()
    .escape()
    .matches(/^[A-Z0-9][A-Z0-9-]*$/i)
    .withMessage('Product code may contain letters, numbers and hyphens only');

export const parsePastedProductValidation = [
  body('pastedText').optional().isString().trim().escape(),
  codeRules('productCode'),
];

export const verifyProductValidation = [codeRules('productCode')];

export const productCreateValidation = [
  body('productCode').isString().trim().escape().matches(/^[A-Z0-9][A-Z0-9-]*$/i).notEmpty(),
  body('name').isString().trim().escape().notEmpty(),
];

export const productUpdateValidation = [
  param('id').isUUID().withMessage('Invalid product id'),
  body('name').optional().isString().trim().escape().notEmpty(),
];

export const posterGenerateValidation = [
  body('productId').isUUID().withMessage('Invalid product id'),
];

export const posterExportValidation = [
  body('posterId').isUUID().withMessage('Invalid poster id'),
];

export const warrantyVerifyValidation = [
  body('productCode').isString().trim().escape().matches(/^[A-Z0-9][A-Z0-9-]*$/i).notEmpty(),
];

export const settingsUpdateValidation = [
  body('dealerName').optional().isString().trim().escape().isLength({ max: 120 }),
  body('customerCareNumber').optional().isString().trim().escape().isLength({ min: 5, max: 20 }),
];

export const idParamValidation = [
  param('id').isUUID().withMessage('Invalid id'),
];

export const listQueryValidation = [
  query('status').optional().isIn(['draft', 'verified', 'partially_verified', 'unverified']),
];

export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  return res.status(400).json({
    success: false,
    message: result.array()[0]?.msg || 'Validation failed',
    errors: result.array(),
  });
};
