const Home = require("./homeSchema");
const { StatusCodes } = require("http-status-codes");
const fs = require("fs");
const path = require("path");
const { deleteFile } = require("../../Utils/fileHelper");

exports.getHome = async (req, res) => {
  try {
    const home = await Home.findOne({ isActive: true });
    if (!home) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Home section not found" });
    }
    res.status(StatusCodes.OK).json({ success: true, data: home });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

exports.createHome = async (req, res) => {
  try {
    // Check if body exists
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const { title, subtitle, description, resumeLink } = req.body;

    // Get file paths if files were uploaded
    const profileImage =
      req.files?.profileImage?.[0]?.path || req.body.profileImage;
    const backgroundImage =
      req.files?.backgroundImage?.[0]?.path || req.body.backgroundImage;

    const update = await Home.updateMany({}, { isActive: false });
    const newHome = new Home({
      title,
      subtitle,
      description,
      profileImage,
      resumeLink,
      backgroundImage,
    });
    const data = await newHome.save();
    res
      .status(StatusCodes.CREATED)
      .json({ success: true, data, message: "Home section created" });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to create",
      error: error.message,
    });
  }
};

exports.updateHome = async (req, res) => {
  const { id } = req.params;

  try {
    const existingHome = await Home.findById(id);

    if (!existingHome) {
      // Delete uploaded files if home not found
      if (req.files) {
        Object.values(req.files)
          .flat()
          .forEach((file) => {
            fs.unlinkSync(file.path);
          });
      }

      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Home section not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle profileImage upload
    if (req.files?.profileImage) {
      // Delete old image if it exists and is a file path (not URL)
      if (
        existingHome.profileImage &&
        !existingHome.profileImage.startsWith("http")
      ) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          existingHome.profileImage
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      updateData.profileImage = req.files.profileImage[0].path;
    }

    // Handle backgroundImage upload
    if (req.files?.backgroundImage) {
      // Delete old image if it exists and is a file path (not URL)
      if (
        existingHome.backgroundImage &&
        !existingHome.backgroundImage.startsWith("http")
      ) {
        const oldImagePath = path.join(
          __dirname,
          "..",
          existingHome.backgroundImage
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      updateData.backgroundImage = req.files.backgroundImage[0].path;
    }

    // Update the home section
    const home = await Home.findByIdAndUpdate(id, updateData, {
      new: true, // Return updated document
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: home,
      message: "Home section updated successfully",
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files) {
      Object.values(req.files)
        .flat()
        .forEach((file) => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update",
      error: error.message,
    });
  }
};
exports.deleteHome = async (req, res) => {
  const { id } = req.params;
  try {
    const home = await Home.findById(id);

    if (!home) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Home section not found",
      });
    }

    deleteFile(home.profileImage);
    deleteFile(home.backgroundImage);

    const deleted = await Home.findByIdAndDelete(id);
    res
      .status(StatusCodes.OK)
      .json({ success: true, data: deleted, message: "Home section deleted" });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to delete",
      error: error.message,
    });
  }
};
