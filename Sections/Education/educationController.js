const Education = require("./educationSchema");
const { StatusCodes } = require("http-status-codes");

exports.getEducation = async (req, res) => {
  try {
    const education = await Education.find().sort({ order: 1, startDate: -1 });

    if (!education || education.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No education records found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: education.length,
      data: education,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.getEducationByID = async (req, res) => {
  try {
    const { id } = req.params;
    const education = await Education.findById(id);

    if (!education) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Education record not found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: education,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * @desc    Create new education record
 * @route   POST /api/education
 * @access  Private
 */
exports.createEducation = async (req, res) => {
  try {
    // Check if body exists
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const {
      institution,
      degree,
      field,
      startDate,
      endDate,
      current,
      grade,
      description,
      location,
      achievements,
      courses,
      order,
      isActive,
    } = req.body;

    // Validate required fields
    if (!institution || !degree || !field || !startDate) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Institution, degree, field, and start date are required",
      });
    }

    // Create education record
    const education = await Education.create({
      institution,
      degree,
      field,
      startDate,
      endDate: current ? undefined : endDate,
      current,
      grade,
      description,
      location,
      achievements: achievements || [],
      courses: courses || [],
      order: order || 0,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: education,
      message: "Education record created successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create education record",
      error: error.message,
    });
  }
};

exports.updateEducation = async (req, res) => {
  try {
    const { id } = req.params;

    // Find existing education record
    const existingEducation = await Education.findById(id);

    if (!existingEducation) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Education record not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // If current is true, remove endDate
    if (updateData.current) {
      updateData.endDate = undefined;
    }

    // Update the education record
    const education = await Education.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: education,
      message: "Education record updated successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update education record",
      error: error.message,
    });
  }
};

exports.deleteEducation = async (req, res) => {
  try {
    const { id } = req.params;
    const education = await Education.findById(id);

    if (!education) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Education record not found",
      });
    }

    const deleted = await Education.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      data: deleted._id,
      message: "Education record deleted successfully",
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to delete education record",
      error: error.message,
    });
  }
};
