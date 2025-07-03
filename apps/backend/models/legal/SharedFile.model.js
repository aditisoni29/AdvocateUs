import mongoose from 'mongoose';

const sharedFileSchema = new mongoose.Schema({
  clientId: { type: String, required: true },
  name: String,
  url: String,
  uploader: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('SharedFile', sharedFileSchema);
