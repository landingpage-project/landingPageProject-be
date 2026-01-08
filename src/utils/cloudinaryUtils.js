export const getPublicIdFromUrl = (url) => {
  try {
    const regex = /\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/;
    const match = url.match(regex);
    return match ? match[1] : null;
  } catch (error) {
    console.error("Error extracting publicId:", error);
    return null;
  }
};
