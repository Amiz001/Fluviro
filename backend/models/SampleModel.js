//This is a sample Mongoose model for a "TeamRequest" entity in a MongoDB database.
import mongoose from "mongoose";
const { Schema } = mongoose;

const TeamRequestSchema = new Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  requestType: {
    type: String,
    required: true,
  },
  time: {
    type: Date,
    required: true,
    default: Date.now,
  },
  status:{
    type : String,
    default : "pending"
  }
});

const TeamRequest = mongoose.model("TeamRequest", TeamRequestSchema);
export default TeamRequest;