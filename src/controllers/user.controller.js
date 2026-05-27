import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { User } from '../models/user.model.js';
import { uploadOnCloudinary } from '../utils/cloudinary.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';


// method for generating tokens
const generateAccessAndRefreshtokens = async (userId) => {
   try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken(); // variable main hold karva liya token ko
    const refreshToken = user.generateRefreshToken();

    // ab refresh token ko database main save karte hain
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false }); // ye jab bhi save karoge to password bhi kick in hoga to uske liye el parameter validatebeforesave:false karenge to usse ye password validate nahi hoga

    return { accessToken, refreshToken };
   } catch (error) {
       throw new ApiError(500, "Error generating tokens");
   }

};

const registerUser = asyncHandler(async (req, res) => {
    // get user details from frontend
    // validation- not empty
    // check if user already exists: username, email
    // check for images, check for avatar
    // upload them to cloudinary, avatar
    // create user object  - create entry in db 
    // remove password and refresh token field from response
    // check for user creation
    // return response

    //user details lene k liye
    const {fullName, email, username, password} = req.body // form se aur json se rsponse aa raha haito isse mil jaega 
    console.log("email:", email)

    // validation
    if(
        [fullName, email, username, password].some((field) => field?.trim() === "") // some method check karta h ki koi bhi field empty to nahi hai
    ){
        throw new ApiError(400, "All fields are required");
    }
    if (!email.includes("@")) {
        throw new ApiError(400, "Invalid email format");
    }

    const existedUser = await User.findOne({
        $or: [
            { email },
            { username }
        ]
    })

    if(existedUser){
        throw new ApiError(409, "User already exists");
    }

    // check for image 
    // ? optionally chain karne k liye ki hamare pass file hai ya nahi best preactice hai ye
    // ye multer ki vajhe se hum files method use kar sakte hai
    const avatarLocalPath = req.files?.avatar[0]?.path;// hamne files ki [0] first property use ki hai jo object leta hai vo humne optionally rakha hai
    // agar file nahi hai to ye undefined return karega aur agar hogi to uska path return karega isiliye path use kiya hai
    // const coverImageLocalPath = req.files?.coverImage[0]?.path; // same for coverimage 

    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required");
    }

    // upload them to cloudinary
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);

    if (!avatar) {
        throw new ApiError(400, "Avatar upload failed");
    }


    // db entry
    const user = await User.create({
        fullName,
        avatar: avatar.url ,
        coverImage: coverImage?.url || "", // coverimage hai to url nikal lo varna as it is rhene do 
        email,
        password,
        username: username.toLowerCase() // username ko lowercase main convert karne ke liye taaki case sensitivity ka issue na ho

    })
    // remove password and refresh token from response
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    );
    // ese bhi karke hata sakte hai undefined karke lekin hum select use karke karenge jisme hume jo field nahi chaiyye vo likhna hota minus sign k sath
    // createdUser.password = undefined;
    // createdUser.refreshToken = undefined;

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering user");
    }
    
    // return response
    return res.status(201).json(
        new ApiResponse(201, createdUser, "User registered successfully")
    )

   
});

const loginUser = asyncHandler(async (req, res) => {
  // req body se data lena
  //username or email
  //find the user 
  //password check
  //access and refresh token generate karke user ko send karunga
  // send tokens in cookie 

  // data lena 
  const {email,username,password} = req.body;

  if (!username && !email) {
    throw new ApiError(400, "Username or email is required");
  }
  // dono main se koi bhi user de to search karna 
  const user = await User.findOne({
    $or: [
      { username },
      { email }
    ]
  })

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  //password check
  const isPasswordValid = await user.isPasswordCorrect(password); // ye method humne user model main banaya hai

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid password");
  }

  // access and refresh token generate karna -> use ek method main daal dete hai
   const { accessToken, refreshToken } = await generateAccessAndRefreshtokens(user._id);

   // abb token ko cookies main bhejenge
   const LoggedInUser = await User.findById(user._id).select("-password -refreshToken"); // ye optional hai ye apke upr hai apko user ko kya kya bhejna hai

   const options = {
    httpOnly: true, // ye security ke liye hota hai ki client side se javascript ke through cookie access na ho sake
    secure: true, // ye ensure karta hai ki cookie sirf https connection par hi bheji jaye
   }
                                   //key           value        security
    return res
    .status(200)
    .cookie("accessToken" , accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200,
            {
                user: LoggedInUser, accessToken, refreshToken
            },
            "User logged in successfully"
        )
    )

});

const logoutUser = asyncHandler(async (req, res) => {
    // cookies se tokens ko remove karna
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1 // this removes refreshToken from the user document
            }
        },
        { new: true } // ye ensure karega ki updated document return ho
    )
    
    const options = {
    httpOnly: true,
    secure: true,
   }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(
        new ApiResponse(
            200,
            {},
            "User logged out successfully"
        )
    )
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken; // refresh token liya pehle cookies se

    if (!incomingRefreshToken) {
        throw new ApiError(401, "unauthorized request");
    }
    
    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
        
        const user =  await User.findById(decodedToken?._id)
    
        if(!user){
            throw new ApiError(401, "Invalid refresh token");
        }
    
        // checking refrsh token
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "refresh token is expired or use");
        }
    
        // if matched
        const options = {
            httpOnly: true,
            secure: true,
        }
    
        const { accessToken, newRefreshToken } = await generateAccessAndRefreshtokens(user._id);
    
        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                  accessToken, refreshToken: newRefreshToken
                },
                "Access token refreshed!!"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token");
    }
});

const changeCurrentPassword = asyncHandler(async (req, res) => {
    const {oldPassword, newPassword} = req.body;

    //ab agar vo password change kar sakta hai to user already login hai to hum jo middleware laga ya hai auth vala usme req.user main user ki information bhi save hogi 
    const user = await User.findById(req.user?._id);
    const isOldPasswordCorrect = await user.isPasswordCorrect(oldPassword); // ye method user model main banaya hai jo check karega ki old password sahi hai ya nahi
    
    if (!isOldPasswordCorrect) {
        throw new ApiError(400, "Old password is incorrect");
    }

    user.password = newPassword; // naya password set kar diya
    await user.save({validateBeforeSave: false}); // changes ko save karna mat bhoolna

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {},
            "Password changed successfully"
        )
    ); 
});

const getCurrentUser = asyncHandler(async (req, res) => {
    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                user: req.user
            },
            "Current user fetched successfully"
        )
    );
});

const updateAccountDetails = asyncHandler(async (req, res) => {
    const { fullName, email } = req.body;

    if (!fullName || !email) {
        throw new ApiError(400, "Please provide all required fields");
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                fullName,
                email
            }
        },
        {new: true}

    ).select("-password");

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                user
            },
            "Account details updated successfully"
        )
    );
}); 

const updateUserAvatar = asyncHandler(async (req, res) => {
    const avatarLocalPath = req.file?.path; // ye multer ke through aaya hua file ka path hai

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required");
    }
    
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    // if avatar upload ho gaya hai and url nahi mila hai to check karna padega 
    if(!avatar.url){
        throw new ApiError(400, "Error while uploading avatar");
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                avatar: avatar.url
            }
        },
        { new: true }
    ).select("-password");

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                user
            },
            "Avatar updated successfully"
        )
    );
});

const updateUserCoverImage = asyncHandler(async (req, res) => {
    const coverImageLocalPath = req.file?.path; // ye multer ke through aaya hua file ka path hai

    if (!coverImageLocalPath) {
        throw new ApiError(400, "Cover image file is required");
    }

    const coverImage = await uploadOnCloudinary(coverImageLocalPath);
    // if cover image upload ho gaya hai and url nahi mila hai to check karna padega
    if (!coverImage.url) {
        throw new ApiError(400, "Error while uploading cover image");
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                coverImage: coverImage.url
            }
        },
        { new: true }
    ).select("-password");

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                user
            },
            "Cover image updated successfully"
        )
    );
});

const getUserChannelProfile = asyncHandler(async (req, res) => {
    // agar channel ki profile chaiiye to uski url pe jate ho vo hume req.params se milega
    const {username} = req.params; // username ko destructure kar liya
    if (!username?.trim()) {
        throw new ApiError(400, "Username is missing");
    }

    const channel = await User.aggregate([
        {
            $match: {
                username: username?.toLowerCase() // case sensitivity ka issue na ho isiliye lowercase main convert kar diya
            }
        },
        {
            $lookup:{
                from: "subscriptions", // ye collection jiska reference humne subscription model main diya hai
                localField: "_id",
                foreignField: "channel",
                as: "subscribers" // subscribers ki list milegi
            }
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "subscriber",
                as: "subscribedTo" // jis channel ko subscribe kiya hai vo mil jaega
            }
        },
        {
            $addFields:{ // additional fields add karne ke liye use hota hai
                subscribersCount: { $size: "$subscribers" },
                channelsSubscribedToCount: { $size: "$subscribedTo" },
                
                isSubscribed: {
                    $cond: {
                        if: { $in: [req.user?._id, "$subscribers.subscriber"] }, // Check if the current user is in the subscribers list
                        then: true,
                        else: false
                    }
                }
            }
        },
        {
            $project: { // ye decide karta hai ki hume kya kya fields chahiye response main
                fullName: 1,
                username: 1,
                subscribersCount: 1,
                channelsSubscribedToCount: 1,
                isSubscribed: 1,
                avatar: 1,
                coverImage: 1,
                email: 1
            }
        }
        
    ])

    if (!channel?.length){
        throw new ApiError(404, "Channel does not exist ");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                channel: channel[0]
            },
            "Channel profile fetched successfully"
        )
    );
});

const getWatchHistory = asyncHandler(async (req, res) => {
    const user = await User.aggregate([
        {
            $match:{
                _id: new mongoose.Types.ObjectId(req.user._id) // aggregation pipeline direct kaam karta hai to iisliye hume yahan ObjectId use karna pad raha hai
            }
        },
        {
            $lookup:{
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                // ab ek subpipeline lagani padegi nahito owner ka kuch nahi milega 
                pipeline:[
                    {
                        $lookup:{ 
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline:[ // isse hame jo jo owner ki details chahiye wo mil jaengi
                                {
                                    $project:{
                                        fullName: 1,
                                        username: 1,
                                        avatar: 1
                                    }
                                }
                            ]
                        }
                    },
                    { // owner details sari array mai aegi to hume loop lagake uski 0th value nikalni padegi jo frontend mai hoga lekin usko assan karne k liye hum data ko thora structure kar denge
                        $addFields:{
                            owner: { $arrayElemAt: ["$owner", 0] } // 
                        }
                    }
                ]
            } 
        }
    ])

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                watchHistory: user[0].watchHistory
            },
            "Watch history fetched successfully"
        )
    );
});




export { 
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    getCurrentUser,
    changeCurrentPassword,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
}