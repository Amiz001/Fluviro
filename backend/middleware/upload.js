const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: (req, file) => ({
    folder: "user_profiles",
    allowed_formats: ["jpg", "png", "jpeg"],
    public_id: `${file.fieldname}-${Date.now()}`, 
  }),
});

const upload = multer({ storage });

module.exports = upload;