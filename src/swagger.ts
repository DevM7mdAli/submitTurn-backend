import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SubmitTurn APIs Documentation',
      version: '1.0.0',
      description: 'API documentation for SubmitTurn project',
    },
    servers: [
      {
        url: 'http://localhost:3000', 
      },
    ],
  },
  apis: [
    './src/routes/*.ts',
    './src/controller/*.ts',
  ],
};

const swaggerSpec = swaggerJSDoc(options);

export { swaggerSpec, swaggerUi };