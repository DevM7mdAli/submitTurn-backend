import express , {request , response}from 'express';
import authenss from "./routes/authen"
import postRoute from "./routes/postRoute"
import errorHandler, { AppError } from './middleware/error.middleware';
import { authUser } from './middleware/auth.middleware';
import companyRoutes from "./routes/companyRoute"; 

const app = express();
const PORT: number= 3000;

app.use(express.json());

app.use("/auth", authenss);
app.use("/post", postRoute);
app.use("/company", companyRoutes);

app.use(authUser);
//every route under this authUser middleware is protected
app.get("/home" , (req,res) => {
  res.send({message: "U r at home", user: (req as any).user})
});

//test the custom error handling
//app.get("/", (req, res) => {
 // throw new Error("we are throwing error")
 //let obj: any ={};
 //obj.functionDoesNotExist();
 //throw new AppError(404 , "there this error");
 //res.send({
 //   message: "hi ziyad"
 // })
//})


//custom error handler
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