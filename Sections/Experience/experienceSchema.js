const mongoose = require('mongoose')
const {deleteFile} = require('../../Utils/fileHelper')
const experienceSchema = new mongoose.Schema({
  company: {
    type: String,
    required: true,
    trim: true
  },
  position: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date
  },
  current: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    required: true
  },
  responsibilities: [String],
  technologies: [String],
  companyLogo: {
    type: String
  },
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

experienceSchema.pre('findOneAndDelete', async function(next) {
  try {
    const doc = await this.model.findOne(this.getQuery());
    if (doc && doc.companyLogo) {
      deleteFile(doc.companyLogo);
    }
    next();
  } catch (error) {
    next(error);
  }
});
const Experience = mongoose.model('experience', experienceSchema )
module.exports = Experience