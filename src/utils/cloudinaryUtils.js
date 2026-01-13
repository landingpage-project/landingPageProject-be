import cloudinary from "../config/cloudinary.js";

// Hàm hỗ trợ lấy Public ID từ URL Cloudinary
export const getPublicIdFromUrl = (url) => {
  try {
    if (!url || typeof url !== "string") return null;
    const parts = url.split("/upload/");
    if (parts.length < 2) return null;

    const right = parts[1];
    // Xóa prefix version (ví dụ: v12345678/)
    const versionRemoved = right.replace(/^v\d+\//, "");

    // Xóa phần mở rộng để lấy ID (ví dụ: folder/image.jpg -> folder/image)
    const lastDot = versionRemoved.lastIndexOf(".");
    if (lastDot === -1) return versionRemoved;
    return versionRemoved.substring(0, lastDot);
  } catch (error) {
    console.error("Error extracting publicId:", error);
    return null;
  }
};

// Hàm hỗ trợ trích xuất tất cả Cloudinary URL từ dữ liệu phức tạp (JSON/Object)
export const extractImageUrls = (data) => {
  const urls = new Set();
  if (!data) return [];

  // Xử lý chuỗi (JSON string)
  if (typeof data === "string") {
    const regex = /https?:\/\/res\.cloudinary\.com\/[^"'\s\\]+/g;
    const matches = data.match(regex);
    if (matches) matches.forEach((url) => urls.add(url));
  }
  // Xử lý Object
  else if (typeof data === "object") {
    const traverse = (obj) => {
      if (!obj) return;
      if (typeof obj === "string" && obj.includes("res.cloudinary.com")) {
        urls.add(obj);
      } else if (typeof obj === "object") {
        Object.values(obj).forEach(traverse);
      }
    };
    traverse(data);
  }
  return Array.from(urls);
};

// Hàm xóa ảnh (xóa đơn lẻ hoặc xóa nhiều )
export const deleteCloudinaryImages = async (publicIds) => {
  if (!publicIds) return;

  const ids = Array.isArray(publicIds) ? publicIds : [publicIds];
  const validIds = ids.filter((id) => id && typeof id === "string");

  if (validIds.length === 0) return;


  try {
    // Tối ưu: Xóa đơn lẻ vs Xóa hàng loạt
    if (validIds.length === 1) {
      await cloudinary.uploader.destroy(validIds[0]);
    } else {
      await cloudinary.api.delete_resources(validIds);
    }
  } catch (error) {
    console.error("[Cloudinary] Delete error:", error);
  }
};
