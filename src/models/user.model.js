import mongoose,{Schema} from "mongoose"; // har baar mongoose.Schema na likhna pade isliye abhi yaha {Schema} likh diya.
import jwt from "jsonwebtoken"; // for verification by token
import bcrypt from "bcrypt"; // to hash password


const userSchema = new Schema({
    username:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        index: true // searching ko optimize karne ke liye
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,    
    },
    fullName:{
        type: String,
        required: true,
        trim: true,
        index: true 
    },
    avatar:{
        type: String, // cloudinary image URL 
        required: true
    },
    coverImage:{
        type: String, // cloudinary image URL
        
    },
    watchHistory: [
        {
    
            type: Schema.Types.ObjectId,
            ref: "Video",
            required: true
        }
    ],
    password: {
        type: String,
        required: [true, "Password is required"]
    },
    refreshToken: {
        type: String,
        
    }
},
{timestamps: true}
);

// mongoose hame methods deta hai aur hum methods create bhi kar sakte hai
// using pre hook so before saving in the database password should be hashed. "save" event hai ki save ho uske pehle
userSchema.pre("save", async function(next) {
    if (!this.isModified("password")) return next(); // agar password modify nahi hua hai to next() kar do, warna password ko hash kar do
    this.password = await bcrypt.hash(this.password, 10);
    
});

userSchema.methods.isPasswordCorrect = async function(password) { // password ko compare karne ke liye method banaya hai
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function() {
    return jwt.sign(
       { // payloads hai ye jo main chata hu ki app rakho
        id: this._id,
        username: this.username,
        email: this.email,
        fullName: this.fullName,
       }, 
        process.env.ACCESS_TOKEN_SECRET, 
      { 
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY 
       }
    );
};

userSchema.methods.generateRefreshToken = function() {
    return jwt.sign({ id: this._id }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: process.env.REFRESH_TOKEN_EXPIRY });
};

export const User = mongoose.model("User", userSchema);

//access token database main store nahi hota
//refresh token ko store karte hain