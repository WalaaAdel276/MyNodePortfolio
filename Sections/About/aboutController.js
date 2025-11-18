const About = require("./aboutSchema");
const { StatusCodes } = require("http-status-codes");
const fs = require("fs");
const path = require("path");
const { deleteFile } = require("../../Utils/fileHelper");

exports.getAbout = async (req, res) => {
  try {
   const  about = await About.find().sort({ createdAt: -1 });

    if (!about) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "About section not found" });
    }
    res.status(StatusCodes.OK).json({ success: true, data: about });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: "Server error", error: error.message });
  }
};
exports.getAboutByID = async (req, res) => {
  const { id } = req.params;
  try {
    const about = await About.findById(id);

    if (!about) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "About section not found" });
    }
    res.status(StatusCodes.OK).json({ success: true, data: about });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: "Server error", error: error.message });
  }
};
exports.createAbout = async (req, res) => {
  try {
    // Check if body exists
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const { heading, bio, yearsOfExperience, projectsCompleted, happyClients } =
      req.body;

    // Get image path (uploaded file or URL from body)
    const image = req.file?.path || req.body.image;

    
    

    // Create new about section
    const about = await About.create({
      heading,
      bio,
      image,
      yearsOfExperience: yearsOfExperience
        ? Number(yearsOfExperience)
        : undefined,
      projectsCompleted: projectsCompleted
        ? Number(projectsCompleted)
        : undefined,
      happyClients: happyClients ? Number(happyClients) : undefined,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: about,
      message: "About section created successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create about section",
      error: error.message,
    });
  }
};

exports.updateAbout = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing about section
    const existingAbout = await About.findById(id);

    if (!existingAbout) {
      // Delete uploaded file if about not found
      if (req.file) {
        deleteFile(req.file.path);
      }

      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "About section not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Convert numeric fields to numbers
    if (updateData.yearsOfExperience) {
      updateData.yearsOfExperience = Number(updateData.yearsOfExperience);
    }
    if (updateData.projectsCompleted) {
      updateData.projectsCompleted = Number(updateData.projectsCompleted);
    }
    if (updateData.happyClients) {
      updateData.happyClients = Number(updateData.happyClients);
    }

    // Handle image upload
    if (req.file) {
      // Delete old image
      deleteFile(existingAbout.image);
      // Set new image path
      updateData.image = req.file.path;
    }

    // Update the about section
    const about = await About.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: about,
      message: "About section updated successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update about section",
      error: error.message,
    });
  }
};
exports.deleteAbout = async (req, res) => {
  const { id } = req.params;
  try {
    const about = await About.findById(id);

    if (!about) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "About section not found",
      });
    }

    deleteFile(about.image);

    const deleted = await About.findByIdAndDelete(id);
    res.status(StatusCodes.OK).json({
      success: true,
      data: deleted.id,
      message: "About section deleted",
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to delete",
      error: error.message,
    });
  }
};
