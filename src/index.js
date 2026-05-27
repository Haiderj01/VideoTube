// require('dotenv').config({path: './env'}); ye line .env file ko load karne ke liye hai, jisme humne PORT aur MONGO_URI define kiya hai. isse hum apne application main use kar sakte hain.
// uper vali line ko hum ese bhii likh sakte hain first import then 8 no vali line 
import dotenv from "dotenv";
import connectDB from "./db/index.js";
import {app}from "./app.js";

dotenv.config({ path: "./.env" }); 

//db k under humne ek asynchronous function create kiya hai jo promise return karta hai to uske baad hum .then or .catch laga sakte hain.jo hum niche handle karne k liye use karenge.
connectDB()
.then(()=>{
   app.listen(process.env.PORT || 8000, () => { // app.listen se ye server start hota hai
      console.log(`Server is running on port ${process.env.PORT || 8000}`);  // agar mongoDB connection successful hua to ye message aayega
   })
   
})
.catch((err) => {
    console.error("MongoDB connection Failed!!", err);
})






/* ye hai first approach jisme humne pura code index file main hi likh diya, abb hum dusri approach dekhenge jisme hum code ko alag alag files main organize karenge. isse hum ek modular structure bana sakte hain. 
import express from "express";
const app = express();

(async () => {
      try {
         await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
         app.on("error", (error) => { // agar express main error aya to ye listner execute hoga.
            console.error("Express error:", error);
            throw error;
         })

         app.listen(process.env.PORT, () => {
            console.log(`Server is running on port ${process.env.PORT}`);
         })

      } catch (error) {
            console.error("Error connecting to MongoDB:", error);
            throw error;
      }
})() */