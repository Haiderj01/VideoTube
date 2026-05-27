import { Router } from "express";
import { changeCurrentPassword, getCurrentUser, getUserChannelProfile, getWatchHistory, loginUser, logoutUser, refreshAccessToken, registerUser, updateAccountDetails, updateUserAvatar, updateUserCoverImage } from "../controllers/user.controller.js";
import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();


router.route("/register").post(
    upload.fields([
        { 
          name : "avatar",
          maxCount: 1 // kitni files upload kar skata hu
        },
        { 
          name : "coverImage",
          maxCount: 1
        }
    ]), // register karne se pehle multer vala middleware use kara hai , aur fields iss liye use kiya hai kyuki multiple files upload kar sake.
    registerUser

);// ye user register method pe leke jaega 

router.route("/login").post(loginUser) // router.route("/login").post(loginUser); same hai, ye user login method pe leke jaega 


//secured routes.           middleware before method
router.route("/logout").post(verifyJWT, logoutUser)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-password").post(verifyJWT, changeCurrentPassword) // url aap khud hi de sakte ho 
router.route("/current-user").get(verifyJWT, getCurrentUser)
router.route("/update-account").patch(verifyJWT, updateAccountDetails)
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar) // single file upload karne ke liye use kiya hai
router.route("/cover-image").patch(verifyJWT, upload.single("coverImage"), updateUserCoverImage) // single file upload karne ke liye use kiya hai

router.route("/channel-profile/:username").get(getUserChannelProfile) // ye username ke basis pe channel profile fetch karega
router.route("/history").get(verifyJWT,getWatchHistory) // ye user ke watch history ko fetch karega


export default router;
