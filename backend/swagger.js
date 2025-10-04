// File: backend/swagger.js
const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Store Rating API',
      version: '1.0.0',
      description: 'A comprehensive API for managing stores, users, and ratings with role-based access control',
      contact: {
        name: 'API Support',
        email: 'support@storerating.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://api.storerating.com',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT token for authentication'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'User ID',
              example: 1
            },
            name: {
              type: 'string',
              minLength: 20,
              maxLength: 60,
              description: 'User full name',
              example: 'John Doe Smith Johnson'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john.doe@example.com'
            },
            address: {
              type: 'string',
              maxLength: 400,
              description: 'User address',
              example: '123 Main Street, City, State 12345'
            },
            role: {
              type: 'string',
              enum: ['admin', 'user', 'store_owner'],
              description: 'User role',
              example: 'user'
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp',
              example: '2024-01-01T00:00:00.000Z'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp',
              example: '2024-01-01T00:00:00.000Z'
            }
          },
          required: ['id', 'name', 'email', 'role']
        },
        Store: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Store ID',
              example: 1
            },
            name: {
              type: 'string',
              description: 'Store name',
              example: 'Tech Store Pro'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Store contact email',
              example: 'contact@techstorepro.com'
            },
            address: {
              type: 'string',
              description: 'Store address',
              example: '456 Technology Avenue, Tech City, TC 12345'
            },
            owner_id: {
              type: 'integer',
              nullable: true,
              description: 'Store owner user ID',
              example: 2
            },
            average_rating: {
              type: 'number',
              format: 'decimal',
              minimum: 0,
              maximum: 5,
              description: 'Average rating of the store',
              example: 4.25
            },
            total_ratings: {
              type: 'integer',
              minimum: 0,
              description: 'Total number of ratings',
              example: 42
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Store creation timestamp',
              example: '2024-01-01T00:00:00.000Z'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'Store last update timestamp',
              example: '2024-01-01T00:00:00.000Z'
            }
          },
          required: ['id', 'name', 'email', 'address']
        },
        Rating: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Rating ID',
              example: 1
            },
            user_id: {
              type: 'integer',
              description: 'User ID who gave the rating',
              example: 1
            },
            store_id: {
              type: 'integer',
              description: 'Store ID being rated',
              example: 1
            },
            rating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              description: 'Rating value (1-5)',
              example: 4
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Rating creation timestamp',
              example: '2024-01-01T00:00:00.000Z'
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'Rating last update timestamp',
              example: '2024-01-01T00:00:00.000Z'
            }
          },
          required: ['id', 'user_id', 'store_id', 'rating']
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Indicates if the request was successful',
              example: true
            },
            message: {
              type: 'string',
              description: 'Response message',
              example: 'Operation completed successfully'
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            error: {
              type: 'string',
              description: 'Error message (only present on failure)',
              example: 'Something went wrong'
            }
          },
          required: ['success']
        },
        AuthResponse: {
          allOf: [
            { $ref: '#/components/schemas/ApiResponse' },
            {
              type: 'object',
              properties: {
                data: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/User' },
                    token: {
                      type: 'string',
                      description: 'JWT authentication token',
                      example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                    }
                  }
                }
              }
            }
          ]
        },
        UserRegistration: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              minLength: 20,
              maxLength: 60,
              description: 'User full name',
              example: 'John Doe Smith Johnson'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john.doe@example.com'
            },
            password: {
              type: 'string',
              minLength: 8,
              description: 'User password (min 8 characters)',
              example: 'SecurePassword123!'
            },
            address: {
              type: 'string',
              maxLength: 400,
              description: 'User address',
              example: '123 Main Street, City, State 12345'
            }
          },
          required: ['name', 'email', 'password']
        },
        UserLogin: {
          type: 'object',
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john.doe@example.com'
            },
            password: {
              type: 'string',
              description: 'User password',
              example: 'SecurePassword123!'
            }
          },
          required: ['email', 'password']
        },
        PasswordUpdate: {
          type: 'object',
          properties: {
            currentPassword: {
              type: 'string',
              description: 'Current password',
              example: 'OldPassword123!'
            },
            newPassword: {
              type: 'string',
              minLength: 8,
              description: 'New password (min 8 characters)',
              example: 'NewSecurePassword123!'
            }
          },
          required: ['currentPassword', 'newPassword']
        },
        StoreCreate: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Store name',
              example: 'Tech Store Pro'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Store contact email',
              example: 'contact@techstorepro.com'
            },
            address: {
              type: 'string',
              description: 'Store address',
              example: '456 Technology Avenue, Tech City, TC 12345'
            },
            owner_id: {
              type: 'integer',
              description: 'Store owner user ID (optional)',
              example: 2
            }
          },
          required: ['name', 'email', 'address']
        },
        RatingSubmit: {
          type: 'object',
          properties: {
            storeId: {
              type: 'integer',
              description: 'Store ID to rate',
              example: 1
            },
            rating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              description: 'Rating value (1-5)',
              example: 4
            }
          },
          required: ['storeId', 'rating']
        },
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Error message',
              example: 'An error occurred'
            },
            error: {
              type: 'string',
              description: 'Detailed error information',
              example: 'Validation failed'
            }
          },
          required: ['success', 'message']
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ],
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and profile management'
      },
      {
        name: 'Users',
        description: 'User management (Admin only)'
      },
      {
        name: 'Stores',
        description: 'Store management and information'
      },
      {
        name: 'Ratings',
        description: 'Rating system for stores'
      }
    ],
    paths: {
      '/api/auth/register': {
        post: {
          tags: ['Authentication'],
          summary: 'Register a new user',
          description: 'Create a new user account with the default role of "user"',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserRegistration' }
              }
            }
          },
          responses: {
            201: {
              description: 'User registered successfully',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' }
                }
              }
            },
            400: {
              description: 'Bad request - validation error or user already exists',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            500: {
              description: 'Internal server error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/auth/login': {
        post: {
          tags: ['Authentication'],
          summary: 'Login user',
          description: 'Authenticate user and return JWT token',
          security: [],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserLogin' }
              }
            }
          },
          responses: {
            200: {
              description: 'Login successful',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' }
                }
              }
            },
            401: {
              description: 'Invalid credentials',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            500: {
              description: 'Internal server error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/auth/me': {
        get: {
          tags: ['Authentication'],
          summary: 'Get current user profile',
          description: 'Retrieve the authenticated user\'s profile information',
          responses: {
            200: {
              description: 'User profile retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiResponse' },
                      {
                        type: 'object',
                        properties: {
                          data: {
                            type: 'object',
                            properties: {
                              user: { $ref: '#/components/schemas/User' }
                            }
                          }
                        }
                      }
                    ]
                  }
                }
              }
            },
            401: {
              description: 'Unauthorized - invalid or missing token',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            404: {
              description: 'User not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/auth/update-password': {
        put: {
          tags: ['Authentication'],
          summary: 'Update user password',
          description: 'Change the authenticated user\'s password',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PasswordUpdate' }
              }
            }
          },
          responses: {
            200: {
              description: 'Password updated successfully',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponse' }
                }
              }
            },
            400: {
              description: 'Bad request - current password incorrect',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            401: {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/auth/profile': {
        put: {
          tags: ['Authentication'],
          summary: 'Update user profile',
          description: 'Update the authenticated user\'s profile information',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    name: {
                      type: 'string',
                      minLength: 20,
                      maxLength: 60,
                      example: 'John Doe Smith Johnson'
                    },
                    email: {
                      type: 'string',
                      format: 'email',
                      example: 'newemail@example.com'
                    },
                    address: {
                      type: 'string',
                      maxLength: 400,
                      example: '456 New Street, New City, State 67890'
                    }
                  }
                }
              }
            }
          },
          responses: {
            200: {
              description: 'Profile updated successfully',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiResponse' },
                      {
                        type: 'object',
                        properties: {
                          data: {
                            type: 'object',
                            properties: {
                              user: { $ref: '#/components/schemas/User' }
                            }
                          }
                        }
                      }
                    ]
                  }
                }
              }
            },
            400: {
              description: 'Bad request - validation error or email already taken',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            },
            401: {
              description: 'Unauthorized',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Error' }
                }
              }
            }
          }
        }
      },
      '/api/auth/logout': {
        post: {
          tags: ['Authentication'],
          summary: 'Logout user',
          description: 'Logout user (client-side token removal)',
          responses: {
            200: {
              description: 'Logout successful',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiResponse' }
                }
              }
            }
          }
        }
      },
      '/api/auth/verify-token': {
        post: {
          tags: ['Authentication'],
          summary: 'Verify token validity',
          description: 'Check if the provided JWT token is valid',
          responses: {
            200: {
              description: 'Token is valid',
              content: {
                'application/json': {
                  schema: {
                    allOf: [
                      { $ref: '#/components/schemas/ApiResponse' },
                      {
                        type: 'object
