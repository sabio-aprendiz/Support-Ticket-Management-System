export const openApiSchemas = {
  ErrorResponse: {
    type: 'object',
    required: ['error'],
    properties: {
      error: {
        type: 'object',
        required: ['code', 'message'],
        properties: {
          code: { type: 'string', example: 'VALIDATION_ERROR' },
          message: { type: 'string', example: 'Request validation failed' },
          details: {},
        },
      },
    },
  },
  UserSummary: {
    type: 'object',
    required: ['id', 'name', 'email', 'role'],
    properties: {
      id: { type: 'string', format: 'uuid' },
      name: { type: 'string' },
      email: { type: 'string', format: 'email' },
      role: { type: 'string', enum: ['ADMIN', 'AGENT', 'CUSTOMER'] },
    },
  },
  AuthResponse: {
    type: 'object',
    required: ['token', 'user'],
    properties: {
      token: { type: 'string', description: 'JWT bearer token (24h expiry)' },
      user: { $ref: '#/components/schemas/UserSummary' },
    },
  },
  PaginationMeta: {
    type: 'object',
    required: ['page', 'limit', 'total', 'totalPages'],
    properties: {
      page: { type: 'integer', example: 1 },
      limit: { type: 'integer', example: 20 },
      total: { type: 'integer', example: 8 },
      totalPages: { type: 'integer', example: 1 },
    },
  },
  TicketResponse: {
    type: 'object',
    required: [
      'id',
      'title',
      'description',
      'priority',
      'status',
      'assignedTo',
      'createdBy',
      'createdAt',
      'updatedAt',
    ],
    properties: {
      id: { type: 'string', format: 'uuid' },
      title: { type: 'string' },
      description: { type: 'string' },
      priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] },
      status: {
        type: 'string',
        enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'],
      },
      assignedTo: { oneOf: [{ $ref: '#/components/schemas/UserSummary' }, { type: 'null' }] },
      createdBy: { $ref: '#/components/schemas/UserSummary' },
      createdAt: { type: 'string', format: 'date-time' },
      updatedAt: { type: 'string', format: 'date-time' },
    },
  },
  CommentResponse: {
    type: 'object',
    required: ['id', 'message', 'createdBy', 'createdAt'],
    properties: {
      id: { type: 'string', format: 'uuid' },
      message: { type: 'string' },
      createdBy: { $ref: '#/components/schemas/UserSummary' },
      createdAt: { type: 'string', format: 'date-time' },
    },
  },
  TicketDetailResponse: {
    allOf: [
      { $ref: '#/components/schemas/TicketResponse' },
      {
        type: 'object',
        required: ['comments'],
        properties: {
          comments: {
            type: 'array',
            items: { $ref: '#/components/schemas/CommentResponse' },
          },
        },
      },
    ],
  },
  PaginatedTickets: {
    type: 'object',
    required: ['data', 'meta'],
    properties: {
      data: { type: 'array', items: { $ref: '#/components/schemas/TicketResponse' } },
      meta: { $ref: '#/components/schemas/PaginationMeta' },
    },
  },
  UserListResponse: {
    type: 'object',
    required: ['data'],
    properties: {
      data: { type: 'array', items: { $ref: '#/components/schemas/UserSummary' } },
    },
  },
  RemoveAgentResponse: {
    type: 'object',
    required: ['removedAgentId', 'reassignment'],
    properties: {
      removedAgentId: { type: 'string', format: 'uuid' },
      reassignment: {
        type: 'object',
        required: ['strategy', 'ticketsAffected', 'ticketsReassigned', 'ticketsUnassigned'],
        properties: {
          strategy: { type: 'string', enum: ['distribute', 'unassign'] },
          ticketsAffected: { type: 'integer' },
          ticketsReassigned: { type: 'integer' },
          ticketsUnassigned: { type: 'integer' },
        },
      },
    },
  },
  HealthResponse: {
    type: 'object',
    required: ['status'],
    properties: {
      status: { type: 'string', example: 'ok' },
    },
  },
} as const;
