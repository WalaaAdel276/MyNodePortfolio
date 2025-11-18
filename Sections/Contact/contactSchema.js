 const mongoose = require ('mongoose')
 const contactSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  availability: {
    type: String,
    default: 'Available for freelance work'
  },
  responseTime: {
    type: String,
    default: '24-48 hours'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const Contact = mongoose.model('contact',contactSchema)
module.exports = Contact