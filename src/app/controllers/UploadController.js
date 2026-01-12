export const uploadFile = (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }
    return res.status(200).json({
      success: true,
      message: "File uploaded successfully",
      data: {
        url: req.file.path, // URL file
        filename: req.file.filename, // Public ID trên Cloudinary
        format: req.file.format,
        size: req.file.size,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "File upload failed",
    });
  }
};
