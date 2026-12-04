
const mongoose = require("mongoose");

const friendSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    birthday: {
        type: Date,
        required: true
    },

    password: {
        type: String,
        required: true
    },

    message: {
        type: String,
        default: "May your life be filled with happiness and success!"
    },
    

music: {
    type: String,
    enum: ["classic", "piano", "party", "cheerful", "none"],
    default: "classic"
}

});

const Friend = mongoose.model("Friend", friendSchema);

module.exports = Friend;
