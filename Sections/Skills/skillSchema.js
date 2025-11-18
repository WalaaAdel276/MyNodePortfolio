const mongoose = require ('mongoose')
const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Soft Skills', 'Other'],
    required: true
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    required: true
  },
  percentage: {
    type: Number,
    min: 0,
    max: 100
  },
  icon: {
    type: String
  },
  yearsOfExperience: {
    type: Number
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
const Skill = mongoose.model('skill',skillSchema)
 module.exports = Skill