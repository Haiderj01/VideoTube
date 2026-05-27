import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";


export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        //(?)agar token na ho to(mobile app) usr ek custom headr bhej raha ho . req.headers ek method hota hai 
        const token = req.cookies?.accessToken || req.headers("Authorization")?.replace("Bearer ", "");// kyuki hame sirf token chaiiye isilye replace use kiya 
    
        if (!token) {
            throw new ApiError(401, "Unauthorized");
        }
    
        // verify token
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    
        const user = await User.findById(decodedToken?._id).select("-password -refreshToken");
    
        if (!user) {
            throw new ApiError(404, "Invalid Access Token");
        }
    
        req.user = user; // ye ek object hai req.user jismain user ki information store kar di hai taki aage ke middleware ya controllers main use kar sake
        next();
    } catch (error) {
        throw new ApiError(401, error.message || "Invalid Access Token");
    }
});