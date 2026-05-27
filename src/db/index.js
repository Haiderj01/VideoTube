import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
   try {
      const connectionInstance = await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}`); // mongoose.connect ek object return karta hai to use hum koi bhi naam de sakte hai.
      console.log(`\n MongoDB connected!! DB host: ${connectionInstance.connection.host}`);  // ye puri connection string lene main kaam ata hai
   } catch (error) {
      console.error("Error connecting to MongoDB:", error);
      process.exit(1);
   }
};

export default connectDB;
