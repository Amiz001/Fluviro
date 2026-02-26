import mongoose from "mongoose";
const { Schema } = mongoose;

const RateSchema = new Schema ({
    minUnit : {
        type : Number,
        required : true,
    },
    maxUnit : {
        type : Number,
        required : true,
    },
    rate: {
        type : Number,
        required: true,
    },
    serviceCharge : {
        type : Number,
        required : true,
    }
});

const WaterRate = mongoose.model("WaterRate", RateSchema);
export default WaterRate;
