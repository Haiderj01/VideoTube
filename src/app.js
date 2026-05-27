import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser'; // iska kaam ye hai ki main mere server se user ka jo browser haina uske under ki  cookies ko access kar saku aur set kar saku i.e CRUD operation kar saku

const app = express();

// Configure middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));
app.use(express.json({ limit: '16kb' })); // JSON data(payload) ke size ko limit karne ke liye eg form data
app.use(express.urlencoded({ extended: true, limit: '16kb' })); // URL-encoded data ko parse karne ke liye aur extended option ka use karenge to app objects k under bhi objects de pate ho .
app.use(express.static('public')); // static files serve karne ke liye, jaise images, css, js files etc. isse hum public folder main rakh sakte hain aur uske andar se serve kar sakte hain.
app.use(cookieParser());

//routes import 
import userRouter from './routes/user.routes.js';

//route declaration
app.use('/api/v1/users', userRouter);// humne routes ko separate file main rakh diya hai isilye app.use karke use kar rahe hain
// ye user.routes.js main leke jaega jo routes main hai.
// ye pehle ispe jaega http://localhost:8000/api/v1/users baad main ispe jaega http://localhost:8000/api/v1/users/register
// saaare routes k liye ek hi line use hogi kyuki ek baar /user mai chala gaya baad main saree ek hi file main honge to kuch badalna nahi padega.

export { app }; // default export bhi use kar sakte hain