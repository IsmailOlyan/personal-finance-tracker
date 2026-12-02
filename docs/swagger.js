export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Personal Finance Tracker API',
    version: '1.0.0',
    description: 'API for tracking income, expenses, categories, profile pictures, and summaries'
  },
  servers: [
    {
      url: 'https://your-api-name.onrender.com',
      description: 'Render Production Server'
    },
    {
      url: 'http://localhost:5000',
      description: 'Local Development Server'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    }
  },
  tags: [
    { name: 'Auth', description: 'Authentication & user profile' },
    { name: 'Transactions', description: 'Income & expense management' },
    { name: 'Upload', description: 'Profile picture upload' },
    { name: 'Admin', description: 'Admin overview (bonus)' }
  ],
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'Ahmed Ali' },
                  email: { type: 'string', example: 'ahmed@example.com' },
                  password: { type: 'string', example: 'Ahmed12345' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'User registered successfully' },
          400: { description: 'Validation failed' },
          409: { description: 'Email already registered' }
        }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login user and get JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'ahmed@example.com' },
                  password: { type: 'string', example: 'Ahmed12345' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login successful' },
          401: { description: 'Invalid credentials' }
        }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get logged-in user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'User profile returned' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/transactions': {
      get: {
        tags: ['Transactions'],
        summary: 'Get all transactions for logged-in user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'List of transactions' },
          401: { description: 'Unauthorized' }
        }
      },
      post: {
        tags: ['Transactions'],
        summary: 'Create a new income or expense transaction',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['amount', 'type', 'category'],
                properties: {
                  title: { type: 'string', example: 'Groceries' },
                  amount: { type: 'number', example: 50 },
                  type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
                  category: { type: 'string', example: 'Food' },
                  description: { type: 'string', example: 'Weekly groceries' },
                  date: { type: 'string', example: '2026-12-02' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Transaction created' },
          400: { description: 'Validation failed' }
        }
      }
    },
    '/api/transactions/monthly-summary': {
      get: {
        tags: ['Transactions'],
        summary: 'Get total spent/earned per category',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Monthly summary returned' }
        }
      }
    },
    '/api/transactions/{id}': {
      put: {
        tags: ['Transactions'],
        summary: 'Update a transaction by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Transaction updated' },
          404: { description: 'Transaction not found' }
        }
      },
      delete: {
        tags: ['Transactions'],
        summary: 'Delete a transaction by ID',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: {
          200: { description: 'Transaction deleted' },
          404: { description: 'Transaction not found' }
        }
      }
    },
    '/api/upload/profile-picture': {
      post: {
        tags: ['Upload'],
        summary: 'Upload profile picture to Cloudinary',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                properties: {
                  image: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Profile picture uploaded' }
        }
      }
    },
    '/admin/overview': {
      get: {
        tags: ['Admin'],
        summary: 'Admin overview (Bonus)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Admin overview stats' },
          403: { description: 'Forbidden - Admins only' }
        }
      }
    }
  }
};