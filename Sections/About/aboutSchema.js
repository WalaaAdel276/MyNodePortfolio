const mongoose = require('mongoose');
const { deleteFile } = require('../../Utils/fileHelper');

 const aboutSchema = new mongoose.Schema({
  heading: {
    type: String,
    required: true,
    trim: true
  },
  bio: {
    type: String,
    required: true
  },
  image: {
    type: String
  },
  yearsOfExperience: {
    type: Number
  },
  projectsCompleted: {
    type: Number
  },
  happyClients: {
    type: Number
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

aboutSchema.pre('findOneAndDelete', async function(next) {
  try {
    const doc = await this.model.findOne(this.getQuery());
    if (doc && doc.image) {
      deleteFile(doc.image);
    }
    next();
  } catch (error) {
    next(error);
  }
});
const About = mongoose.model('about',aboutSchema)
module.exports = About