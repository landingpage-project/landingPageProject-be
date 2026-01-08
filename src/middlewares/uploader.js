import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req,file) => {
    const userId = req.user._id
    const type = req.query.type || "common"

    return {
        // dynamic folder
        folder: `landing_page_project/${type}/${userId}`,
        
        // ten file
        public_id: `${file.originalname}-${Date.now()}`,
        allowed_formats: ["png", "jpg", "jpeg", "gif", "webp"],
        
    }
  },
});

const uploadCloud = multer({ storage });

export default uploadCloud;
