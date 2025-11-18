const mongoose = require("mongoose");

const homeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    subtitle: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    profileImage: {
      type: String,
      required: true,
    },
    resumeLink: {
      type: String,
    },
    backgroundImage: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);
const Home = mongoose.model("home", homeSchema);

module.exports = Home;
