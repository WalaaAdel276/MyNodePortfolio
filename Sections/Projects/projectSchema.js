const mongoose = require("mongoose");
const { deleteFile, deleteFiles } = require("../../Utils/fileHelper");
const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    longDescription: {
      type: String,
    },
    image: {
      type: String,
      required: true,
    },
    images: [String],
    technologies: [String],
    category: {
      type: String,
      enum: [
        "Web",
        "Mobile",
        "Desktop",
        "AI/ML",
        "Backend",
        "Frontend",
        "Full Stack",
        "Other",
      ],
      required: true,
    },
    liveLink: {
      type: String,
    },
    githubLink: {
      type: String,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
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
projectSchema.pre('findOneAndDelete', async function(next) {
  try {
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
      deleteFile(doc.image);
      deleteFiles(doc.images);
    }
    next();
  } catch (error) {
    next(error);
  }
});
const Project = mongoose.model("project", projectSchema);
module.exports = Project;
