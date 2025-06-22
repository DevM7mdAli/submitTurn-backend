import express , {request , response}from 'express';
import cors from 'cors';
import authenss from "./routes/authen"
import applicationRoute from "./routes/applicationRoute"
import postRoute from "./routes/postRoute"
import errorHandler, { AppError } from './middleware/error.middleware';
import { authUser } from './middleware/auth.middleware';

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

// Protected routes
app.use("/api/protected", authUser);
app.get("/api/protected/home", (req,res) => {
  res.send({message: "U r at home", user: (req as any).user})
});

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});


/*app.get("/" , (req,res) => {

}) 

/*app.all('*', (req, res) => {
  res.status(404).send('404 - Page not found');
  res.Status(404).sendFile(>>>>)
});*/

//npm i -D ts-node