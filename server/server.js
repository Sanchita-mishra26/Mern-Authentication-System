import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import 'dotenv/config';
import connectDB from './config/mongodb.js'
import authRouter from './Routes/authRoutes.js';


//initialize express app
const app = express();
const PORT = process.env.PORT || 4000;
connectDB();

//import mongodb connection function
app.use(express.json());
//to parse json data
app.use(cookieParser());
//to parse cookies
app.use(cors({credentials:true}));

//API endpoints 
app.get('/', (req , res)=>{ res.send('API is running')});
app.use('/api/auth', authRouter)

//import routes
app.listen(PORT, ()=> console.log(`Server running on port ${PORT}`));

