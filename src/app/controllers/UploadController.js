export const uploadImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Image uploaded successfully",
    url: req.file.path,
  });
};
