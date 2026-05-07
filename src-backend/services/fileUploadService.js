import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

function bufferToStream(buffer) {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

export function uploadBuffer(buffer, folder, resourceType = 'auto') {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format,
          bytes: result.bytes,
        });
      },
    );

    bufferToStream(buffer).pipe(uploadStream);
  });
}

export async function uploadFile(file, folder, resourceType = 'auto') {
  if (!file?.buffer) {
    const error = new Error('فایل آپلود شده buffer ندارد. upload middleware باید memoryStorage باشد.');
    error.statusCode = 400;
    throw error;
  }

  return uploadBuffer(file.buffer, folder, resourceType);
}

export default {
  uploadBuffer,
  uploadFile,
};
