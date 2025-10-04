// File: backend/middleware/validation.js
const { body, validationResult } = require('express-validator');


// Handle validation errors
const handleValidationErrors = (req, res, next) => {
 const errors = validationResult(req);
 if (!errors.isEmpty()) {
   return res.status(400).json({
     success: false,
     message: 'Validation failed',
     errors: errors.array()
   });
 }
 next();
};


// User registration validation
const validateUserRegistration = [
 body('name')
   .isLength({ min: 20, max: 60 })
   .withMessage('Name must be between 20 and 60 characters')
   .trim(),
 body('email')
   .isEmail()
   .withMessage('Please provide a valid email address')
   .normalizeEmail(),
 body('password')
   .isLength({ min: 8, max: 16 })
   .withMessage('Password must be between 8 and 16 characters')
   .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
   .withMessage('Password must contain at least one uppercase letter and one special character'),
 body('address')
   .optional()
   .isLength({ max: 400 })
   .withMessage('Address must not exceed 400 characters')
   .trim(),
  body('role')
    .optional()
    .isIn(['user', 'store_owner'])
    .withMessage('Invalid role specified'),
 handleValidationErrors
];


// User login validation
const validateUserLogin = [
 body('email')
   .isEmail()
   .withMessage('Please provide a valid email address')
   .normalizeEmail(),
 body('password')
   .notEmpty()
   .withMessage('Password is required'),
 handleValidationErrors
];


// Password update validation
const validatePasswordUpdate = [
 body('currentPassword')
   .notEmpty()
   .withMessage('Current password is required'),
 body('newPassword')
   .isLength({ min: 8, max: 16 })
   .withMessage('New password must be between 8 and 16 characters')
   .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
   .withMessage('New password must contain at least one uppercase letter and one special character'),
 handleValidationErrors
];


// Store creation/update validation
const validateStore = [
 body('name')
   .isLength({ min: 1, max: 255 })
   .withMessage('Store name is required and must not exceed 255 characters')
   .trim(),
 body('email')
   .isEmail()
   .withMessage('Please provide a valid email address')
   .normalizeEmail(),
 body('address')
   .isLength({ min: 1, max: 400 })
   .withMessage('Address is required and must not exceed 400 characters')
   .trim(),
 handleValidationErrors
];


// Rating validation
const validateRating = [
 body('rating')
   .isInt({ min: 1, max: 5 })
   .withMessage('Rating must be an integer between 1 and 5'),
 body('storeId')
   .isInt({ min: 1 })
   .withMessage('Valid store ID is required'),
 body('comment')
   .optional({ checkFalsy: true })
   .isString()
   .withMessage('Comment must be a string'),
 handleValidationErrors
]


// User creation by admin validation
const validateAdminUserCreation = [
 body('name')
   .isLength({ min: 20, max: 60 })
   .withMessage('Name must be between 20 and 60 characters')
   .trim(),
 body('email')
   .isEmail()
   .withMessage('Please provide a valid email address')
   .normalizeEmail(),
 body('password')
   .isLength({ min: 8, max: 16 })
   .withMessage('Password must be between 8 and 16 characters')
   .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/)
   .withMessage('Password must contain at least one uppercase letter and one special character'),
 body('address')
   .isLength({ max: 400 })
   .withMessage('Address must not exceed 400 characters')
   .trim(),
 body('role')
   .isIn(['admin', 'user', 'store_owner'])
   .withMessage('Role must be admin, user, or store_owner'),
 handleValidationErrors
];


// Search validation
const validateSearch = [
 body('query')
   .optional()
   .isLength({ min: 1, max: 255 })
   .withMessage('Search query must not exceed 255 characters')
   .trim(),
 body('filters')
   .optional()
   .isObject()
   .withMessage('Filters must be an object'),
 handleValidationErrors
];


module.exports = {
 validateUserRegistration,
 validateUserLogin,
 validatePasswordUpdate,
 validateStore,
 validateRating,
 validateAdminUserCreation,
 validateSearch,
 handleValidationErrors
};
