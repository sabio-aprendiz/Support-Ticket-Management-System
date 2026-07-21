import { openApiSchemas } from './schemas.js';

const errorResponse = (description: string) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorResponse' },
    },
  },
});

const bearerSecurity = [{ bearerAuth: [] }];

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Support Ticket Management System API',
    version: '1.1.0',
    description:
      'REST API for support ticket management. Authenticate via `POST /api/v1/auth/login` or `POST /api/v1/auth/register`, then pass `Authorization: Bearer <token>` on protected routes. See api-contract.md for full behavioral details.',
  },
  servers: [{ url: 'http://localhost:3001', description: 'Local development' }],
  tags: [
    { name: 'Health', description: 'Service health' },
    { name: 'Auth', description: 'Login, register, and session' },
    { name: 'Tickets', description: 'Ticket CRUD and comments' },
    { name: 'Users', description: 'User listing and agent management (admin)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT from login or register',
      },
    },
    schemas: openApiSchemas,
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'sam.customer@stms.demo' },
                  password: { type: 'string', example: 'password123' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Authenticated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          '401': errorResponse('Invalid credentials or inactive account'),
        },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'role'],
                properties: {
                  name: { type: 'string', minLength: 1, maxLength: 100 },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  role: { type: 'string', enum: ['CUSTOMER', 'AGENT'] },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Registered and authenticated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          '400': errorResponse('Validation error'),
          '409': errorResponse('Email already registered'),
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current user',
        security: bearerSecurity,
        responses: {
          '200': {
            description: 'Current user',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserSummary' },
              },
            },
          },
          '401': errorResponse('Unauthorized'),
        },
      },
    },
    '/api/v1/tickets': {
      get: {
        tags: ['Tickets'],
        summary: 'List tickets',
        security: bearerSecurity,
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          {
            name: 'limit',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
          },
          { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search title/description' },
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string' },
            description: 'Comma-separated statuses, e.g. OPEN,IN_PROGRESS',
          },
          {
            name: 'priority',
            in: 'query',
            schema: { type: 'string' },
            description: 'Comma-separated priorities, e.g. HIGH,CRITICAL',
          },
          {
            name: 'assignedTo',
            in: 'query',
            schema: { type: 'string', format: 'uuid' },
            description: 'Admin/Agent only',
          },
        ],
        responses: {
          '200': {
            description: 'Paginated ticket list',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PaginatedTickets' },
              },
            },
          },
          '400': errorResponse('Invalid query'),
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden (e.g. customer using assignedTo filter)'),
        },
      },
      post: {
        tags: ['Tickets'],
        summary: 'Create ticket',
        security: bearerSecurity,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title', 'description'],
                properties: {
                  title: { type: 'string', minLength: 1, maxLength: 200 },
                  description: { type: 'string', minLength: 1, maxLength: 5000 },
                  priority: {
                    type: 'string',
                    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
                    default: 'MEDIUM',
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Ticket created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TicketResponse' },
              },
            },
          },
          '400': errorResponse('Validation error'),
          '401': errorResponse('Unauthorized'),
        },
      },
    },
    '/api/v1/tickets/{id}': {
      get: {
        tags: ['Tickets'],
        summary: 'Get ticket detail',
        security: bearerSecurity,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': {
            description: 'Ticket with comments',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TicketDetailResponse' },
              },
            },
          },
          '400': errorResponse('Malformed UUID'),
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
          '404': errorResponse('Not found'),
        },
      },
      patch: {
        tags: ['Tickets'],
        summary: 'Update ticket',
        security: bearerSecurity,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                minProperties: 1,
                properties: {
                  title: { type: 'string', minLength: 1, maxLength: 200 },
                  description: { type: 'string', minLength: 1, maxLength: 5000 },
                  priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
                  status: {
                    type: 'string',
                    enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'],
                  },
                  assignedTo: { type: 'string', format: 'uuid', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Updated ticket',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TicketResponse' },
              },
            },
          },
          '400': errorResponse('Validation error'),
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
          '404': errorResponse('Not found'),
          '422': errorResponse('Invalid status transition'),
        },
      },
    },
    '/api/v1/tickets/{id}/comments': {
      post: {
        tags: ['Tickets'],
        summary: 'Add comment',
        security: bearerSecurity,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['message'],
                properties: {
                  message: { type: 'string', minLength: 1, maxLength: 2000 },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Comment created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CommentResponse' },
              },
            },
          },
          '400': errorResponse('Validation error'),
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
          '404': errorResponse('Not found'),
        },
      },
    },
    '/api/v1/users': {
      get: {
        tags: ['Users'],
        summary: 'List users',
        description: 'Admin and Agent only. Returns active users.',
        security: bearerSecurity,
        parameters: [
          {
            name: 'role',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by role, comma-separated e.g. AGENT,ADMIN',
          },
        ],
        responses: {
          '200': {
            description: 'User list',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserListResponse' },
              },
            },
          },
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
        },
      },
    },
    '/api/v1/users/agents': {
      get: {
        tags: ['Users'],
        summary: 'List agents',
        description: 'Admin only. Active agents only.',
        security: bearerSecurity,
        responses: {
          '200': {
            description: 'Agent list',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserListResponse' },
              },
            },
          },
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create agent',
        description: 'Admin only.',
        security: bearerSecurity,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', minLength: 1, maxLength: 100 },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Agent created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserSummary' },
              },
            },
          },
          '400': errorResponse('Validation error'),
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
          '409': errorResponse('Email already registered'),
        },
      },
    },
    '/api/v1/users/agents/{id}': {
      delete: {
        tags: ['Users'],
        summary: 'Remove agent',
        description:
          'Admin only. Deactivates agent and reassigns open/in-progress tickets per strategy.',
        security: bearerSecurity,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  reassignStrategy: {
                    type: 'string',
                    enum: ['distribute', 'unassign'],
                    default: 'distribute',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Agent removed',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RemoveAgentResponse' },
              },
            },
          },
          '400': errorResponse('Validation error'),
          '401': errorResponse('Unauthorized'),
          '403': errorResponse('Forbidden'),
          '404': errorResponse('Agent not found'),
        },
      },
    },
  },
} as const;
