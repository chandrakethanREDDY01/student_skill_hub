 import mongoose from 'mongoose';

const jobRoleSchema = new mongoose.Schema({
  role: {                 // ✅ FIXED
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  requiredSkills: {
    type: [String],
    default: []
  },
  description: {
    type: String,
    default: ""
  }
});

export default mongoose.model('JobRole', jobRoleSchema);