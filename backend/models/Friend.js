
const mongoose = require("mongoose");

const friendSchema = new mongoose.Schema({

        adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Admin",
        required: true,
        index: true
    },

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
    tokenVersion: {
        type: Number,
        default: 0
},

    message: {
        type: String,
        default: "May your life be filled with happiness and success!"
    },


music: {
    type: String,
    enum: ["classic", "piano", "party", "cheerful", "none"],
    default: "classic"
},
    questions: {
        type: [
            {
                question: {
                    type: String,
                    required: true,
                    trim: true
                },

                options: {
                    type: [String],
                    required: true,
                    validate: {
                        validator: function(value) {
                            return value.length === 4 &&
                                value.every(option => option.trim() !== "");
                        },
                        message: "Each question must have exactly 4 options."
                    }
                },

                answer: {
                    type: String,
                    required: true,
                    trim: true
                }
            }
        ],
        default: []
    }

});

const Friend = mongoose.model("Friend", friendSchema);

module.exports = Friend;
