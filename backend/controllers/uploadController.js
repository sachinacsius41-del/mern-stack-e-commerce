
import cloudinary from '../config/cloudinary.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const uploadBuffer = (buffer, folder = 'premium-ecommerce') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 2000, height: 2000, crop: 'limit' },
          { quality: 'auto' },
          { fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });

export const uploadImages = asyncHandler(async (req, res) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new ApiError(503, 'Image upload service is not configured.');
  }

  if (!req.files?.length) {
    throw new ApiError(400, 'Please select at least one image.');
  }

  const uploaded = [];

  try {
    for (const file of req.files) {
      if (!file.mimetype?.startsWith('image/')) {
        throw new ApiError(400, 'Only image files are allowed.');
      }

      const result = await uploadBuffer(file.buffer);

      uploaded.push({
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
      });
    }
  } catch (error) {
    await Promise.allSettled(
      uploaded.map((image) =>
        cloudinary.uploader.destroy(image.publicId, {
          resource_type: 'image',
        })
      )
    );

    throw error;
  }

  res.status(201).json({
    success: true,
    message: 'Images uploaded successfully.',
    images: uploaded,
  });
});

export const deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;

  if (!publicId || typeof publicId !== 'string') {
    throw new ApiError(400, 'Image public ID is required.');
  }

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
  });

  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new ApiError(400, 'Unable to delete image.');
  }

  res.status(200).json({
    success: true,
    message: 'Image deleted successfully.',
  });
});
