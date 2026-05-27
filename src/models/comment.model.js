import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

const commentSchema = new Schema(
    {
        content: {
            type: String,
            required: true
        },
        video: {
            type: Schema.Types.ObjectId,
            ref: "Video",
            required: true
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    }
    ,{timestamps: true}
);
commentSchema.plugin(mongooseAggregatePaginate); // ye abilility deta hai ki kitne video aur comments bhej sakte hai 
export const Comment = mongoose.model("Comment", commentSchema);