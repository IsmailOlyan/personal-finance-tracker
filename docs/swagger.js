// Qaybaha dhowr jeer la isticmaalo
const transactionProperties = {
  type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
  amount: { type: 'number', example: 50 },
  category: { type: 'string', example: 'Food' },
  description: { type: 'string', example: 'Weekly groceries' },
  date: { type: 'string', format: 'date', example: '2026-12-03' }
};

const idParameter = [
  { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
];

export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Personal Finance Tracker API',
    version: '1.0.0',
    description: 'API for tracking income, expenses, categories, profile pictures, and summaries'
  },
  servers: [
    {
      url: 'https://personal-finance-tracker-irod.onrender.com',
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
    { name: 'Health', description: 'API status' },
    { name: 'Auth', description: 'Authentication & user profile' },
    { name: 'Transactions', description: 'Income & expense management' },
    { name: 'Categories', description: 'Income & expense categories' },
    { name: 'Upload', description: 'Profile picture upload' },
    { name: 'Admin', description: 'Admin overview (bonus)' }
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Check that the API is running',
        responses: {
          200: { description: 'API is running' }
        }
      }
    },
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
                  name: { type: 'string', minLength: 2, example: 'Ahmed Ali' },
                  email: { type: 'string', format: 'email', example: 'ahmed@example.com' },
                  password: { type: 'string', minLength: 6, example: 'Ahmed12345' }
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
                  email: { type: 'string', format: 'email', example: 'ahmed@example.com' },
                  password: { type: 'string', example: 'Ahmed12345' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login successful' },
          400: { description: 'Validation failed' },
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
                properties: transactionProperties
              }
            }
          }
        },
        responses: {
          201: { description: 'Transaction created' },
          400: { description: 'Validation failed' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/transactions/summary': {
      get: {
        tags: ['Transactions'],
        summary: 'Get total income, total expense and balance',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Summary returned' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/transactions/monthly-summary': {
      get: {
        tags: ['Transactions'],
        summary: 'Get totals per month and category',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'month',
            in: 'query',
            required: false,
            description: 'Format: YYYY-MM',
            schema: { type: 'string', example: '2026-12' }
          }
        ],
        responses: {
          200: { description: 'Monthly summary returned' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/transactions/{id}': {
      get: {
        tags: ['Transactions'],
        summary: 'Get one transaction by ID',
        security: [{ bearerAuth: [] }],
        parameters: idParameter,
        responses: {
          200: { description: 'Transaction returned' },
          400: { description: 'Invalid transaction ID' },
          401: { description: 'Unauthorized' },
          403: { description: 'Not your transaction' },
          404: { description: 'Transaction not found' }
        }
      },
      put: {
        tags: ['Transactions'],
        summary: 'Update a transaction by ID',
        security: [{ bearerAuth: [] }],
        parameters: idParameter,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: transactionProperties
              }
            }
          }
        },
        responses: {
          200: { description: 'Transaction updated' },
          400: { description: 'Validation failed' },
          401: { description: 'Unauthorized' },
          403: { description: 'Not your transaction' },
          404: { description: 'Transaction not found' }
        }
      },
      delete: {
        tags: ['Transactions'],
        summary: 'Delete a transaction by ID',
        security: [{ bearerAuth: [] }],
        parameters: idParameter,
        responses: {
          200: { description: 'Transaction deleted' },
          400: { description: 'Invalid transaction ID' },
          401: { description: 'Unauthorized' },
          403: { description: 'Not your transaction' },
          404: { description: 'Transaction not found' }
        }
      }
    },
    '/api/categories': {
      get: {
        tags: ['Categories'],
        summary: 'Get default categories',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'type',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['income', 'expense'] }
          }
        ],
        responses: {
          200: { description: 'Categories returned' },
          401: { description: 'Unauthorized' }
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
                required: ['file'],
                properties: {
                  file: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'Profile picture uploaded' },
          400: { description: 'No file uploaded' },
          401: { description: 'Unauthorized' },
          500: { description: 'Cloudinary upload failed' }
        }
      }
    },
    '/api/admin/overview': {
      get: {
        tags: ['Admin'],
        summary: 'Totals and top spending categories (admins only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Admin overview returned' },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden - Admins only' }
        }
      }
    }
  }
};
