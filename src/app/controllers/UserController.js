import UserModel from "../models/UserModel.js";

import cloudinary from "../../config/cloudinary.js";
import { getPublicIdFromUrl } from "../../utils/cloudinaryUtils.js";

// Lấy thông tin cá nhân của người đang đăng nhập
export const getUserDetail = async (req, res) => {
  const userId = req.user._id;
  try {
    const user = await UserModel.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User found",
      data: user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Cập nhật thông tin sale
export const updateSaleInfo = async (req, res) => {
  const userId = req.user._id;

  try {
    let { saleInfo } = req.body;

    // Parse JSON nếu client gửi dạng string
    if (typeof saleInfo === "string") {
      try {
        saleInfo = JSON.parse(saleInfo);
      } catch (error) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid JSON format" });
      }
    }

    // Chuẩn bị dữ liệu update
    const updateData = {
      "profile.fullName": saleInfo.fullName,
      "profile.phoneNumber": saleInfo.phoneNumber,
      "profile.zaloLink": saleInfo.zaloLink,
      "profile.websiteUrl": saleInfo.websiteUrl,
      position: saleInfo.position,
    };

    // Xử lý logic ưu tiên ảnh: Có file mới -> lấy path file mới; Không -> lấy url cũ gửi lên
    if (req.file) {
      updateData["profile.avatarUrl"] = req.file.path;
    } else if (saleInfo.avatarUrl) {
      updateData["profile.avatarUrl"] = saleInfo.avatarUrl;
    }

    // { new: false } -> Trả về document CŨ (trước khi update) để ta lấy link ảnh cũ xóa đi
    const originalUser = await UserModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: false, runValidators: true }
    ).select("profile.avatarUrl");

    if (!originalUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    // Nếu có upload ảnh mới VÀ user cũ đã có ảnh -> Xóa ảnh cũ
    if (req.file && originalUser.profile && originalUser.profile.avatarUrl) {
      const oldAvatarUrl = originalUser.profile.avatarUrl;
      const publicId = getPublicIdFromUrl(oldAvatarUrl);

      if (publicId) {
        // LƯU Ý QUAN TRỌNG: Không dùng 'await' ở đây.
        // Để nó chạy ngầm (background), nếu lỗi thì log ra console server, không ảnh hưởng client.
        cloudinary.uploader.destroy(publicId).catch((err) => {
          console.error(
            `[Background Job] Failed to delete old avatar for user ${userId}:`,
            err
          );
        });
      }
    }

    // Ta truy vấn lại 1 lần nhẹ để lấy data mới nhất chính xác trả về (nhanh hơn nhiều so với chờ Cloudinary)
    const updatedUser = await UserModel.findById(userId).select("-password");

    return res.status(200).json({
      success: true,
      message: "Cập nhật thông tin thành công",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update Sale Info Error:", error);
    // Nếu có lỗi và đã lỡ upload ảnh mới lên Cloudinary (req.file), nên xóa ảnh mới đó đi để tránh rác (Optional)
    if (req.file && req.file.filename) {
      cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: "Lỗi hệ thống khi cập nhật",
    });
  }
};

// public view
export const getPublicProfile = async (req, res) => {
  const { username } = req.params;

  try {
    const user = await UserModel.findOne({ username }).select(
      "profile.fullName profile.avatarUrl profile.phoneNumber profile.zaloLink profile.websiteUrl position"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Profile found",
      data: user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
