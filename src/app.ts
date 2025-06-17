import express, { Express, Request, Response } from 'express';

const app: Express = express();
const port = 3000;

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

app.get('/', (req: Request, res: Response) => {
  res.send('hello worldddddd');
});

app.get('/home', (req: Request, res: Response) => {
  res.send('Welcome to the home page!');
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled Rejection:', error);
});

try {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
} catch (error) {
  console.error('Failed to start server:', error);
}
