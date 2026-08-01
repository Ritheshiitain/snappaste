import { Express } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SnapPaste API',
      version: '1.0.0',
      description:
        'REST API for SnapPaste — an open-source PasteBin clone. ' +
        'Create, view, list, and delete code/text pastes with optional expiry.',
      contact: { name: 'SnapPaste', url: 'https://github.com/snappaste' },
    },
    servers: [
      { url: '/api', description: 'Current environment API' },
      { url: 'http://localhost:4000', description: 'Local development' },
    ],
    components: {
      schemas: {
        Paste: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', example: 'a1b2c3d4-...' },
            title: { type: 'string', nullable: true, example: 'My Script' },
            content: { type: 'string', example: 'console.log("hello")' },
            language: { type: 'string', default: 'plaintext', example: 'javascript' },
            ownerToken: { type: 'string', format: 'uuid', description: 'Store this in localStorage to authorize deletion' },
            createdAt: { type: 'string', format: 'date-time' },
            expiresAt: { type: 'string', format: 'date-time', nullable: true },
            views: { type: 'integer', default: 0 },
          },
        },
        PasteListItem: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string', nullable: true },
            language: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            expiresAt: { type: 'string', format: 'date-time', nullable: true },
            views: { type: 'integer' },
            snippet: { type: 'string', description: 'First 200 characters of content' },
          },
        },
        CreatePasteBody: {
          type: 'object',
          required: ['content'],
          properties: {
            title: { type: 'string', maxLength: 200, example: 'My Script' },
            content: { type: 'string', minLength: 1, maxLength: 500000, example: 'console.log("hello")' },
            language: { type: 'string', maxLength: 50, default: 'plaintext', example: 'javascript' },
            expiresIn: {
              type: 'string',
              enum: ['1h', '1d', '7d', 'never'],
              default: 'never',
            },
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                code: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
  // Scan route files for @openapi JSDoc comments
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
};

export const setupSwagger = (app: Express): void => {
  const spec = swaggerJsdoc(options);

  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(spec, {
      customSiteTitle: 'SnapPaste API Docs',
      customCss: `
        .swagger-ui .topbar { background-color: #0F172A; }
        .swagger-ui .topbar .download-url-wrapper { display: none; }
      `,
    })
  );

  // Expose the raw OpenAPI spec as JSON
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(spec);
  });
};
