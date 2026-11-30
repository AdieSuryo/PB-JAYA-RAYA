import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// fungsi upload cloudinary
export const uploadToCloudinary = (fileBuffer, folder, publicId) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `pbjr_apps/${folder}`,
        public_id: publicId,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    uploadStream.end(fileBuffer);
  });
};

// optimasi size foto
export const getOptimizedUrl = (publicId, resourceType = "image") => {
  if (resourceType !== "image") {
    return cloudinary.url(publicId, {
      resource_type: resourceType,
      secure: true,
    });
  }

  return cloudinary.url(publicId, {
    fetch_format: "auto",
    quality: "auto",
    secure: true,
  });
};
