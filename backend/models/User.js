import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    /* 🔐 Link to Auth User (VERY IMPORTANT) */
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AuthUser',
      required: true,
      index: true
    },

    name: {
      type: String,
      default: 'User',
      trim: true
    },

    skills: {
      type: [String],
      default: []
    },

    careerGoal: {
      type: String,
      required: true,
      trim: true
    },

    /* 📊 Skill Gap Analysis */
    skillGap: {
      userSkills: [String],
      requiredSkills: [String],
      matchedSkills: [String],
      missingSkills: [String],
      matchPercentage: {
        type: Number,
        default: 0
      },
      gapLevel: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'High'
      },
      suggestions: [String]
    }
  },
  { timestamps: true }
);

/* 🔥 Optional: Clean JSON output */
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  }
});

export default mongoose.model('User', userSchema);