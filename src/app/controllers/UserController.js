import UserModel from "../models/UserModel.js";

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
    const { saleInfo } = req.body;
    const user = await UserModel.findByIdAndUpdate(
      userId,
      {
        $set: {
          "profile.fullName": saleInfo.fullName,
          "profile.phoneNumber": saleInfo.phoneNumber,
          "profile.zaloLink": saleInfo.zaloLink,
          "profile.avatarUrl": saleInfo.avatarUrl,
          "profile.websiteUrl": saleInfo.websiteUrl,
          position: saleInfo.position,
        },
      },
      { new: true }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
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
