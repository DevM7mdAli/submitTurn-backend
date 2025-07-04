import express from 'express';
import cors from 'cors';
import authenss from "./routes/signRoute"
import applicationRoute from "./routes/applicationRoute"
import postRoute from "./routes/postRoute"
import profileRoute from "./routes/profileRoute"
import dashboardRoute from "./routes/dashboardRoute"
import errorHandler from './middleware/error.middleware';
import { swaggerSpec, swaggerUi } from './swagger';

const app = express();
const PORT: number= 3000;

// CORS configuration
const corsOptions = {
  origin: 'http://localhost:4200',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

// Apply middlewares
app.use(cors(corsOptions));
app.use(express.json());

// API routes
app.use("/api/auth", authenss);
app.use("/api/post", postRoute);
app.use("/api/applications", applicationRoute);
app.use("/api/profile",profileRoute);
app.use('/api/dashboard', dashboardRoute);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/*app.all('*', (req, res) => {
  res.status(404).send('404 - Page not found');
});*/

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});






