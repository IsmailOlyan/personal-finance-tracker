import cloudinary from '../utils/cloudinary.js';
import User from '../models/User.js';

export const uploadFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'FinanceTrack_uploads', resource_type: 'auto' },
    async (error, result) => {
      if (error) {
        return res.status(500).json({
          message: 'Cloudinary upload failed',
          error: error.message || error
        });
      }

      try {
        // Link-ga sawirka ku kaydi user-ka
        await User.findByIdAndUpdate(req.user._id, { profilePicture: result.secure_url });
      } catch (saveError) {
        return res.status(500).json({ message: 'Could not save profile picture' });
      }

      return res.status(201).json({
        success: true,
        fileUrl: result.secure_url
      });
    }
  );

  stream.end(req.file.buffer);
};