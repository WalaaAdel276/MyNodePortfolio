const Skill = require("./skillSchema");
const { StatusCodes } = require("http-status-codes");
const { deleteFile } = require("../../Utils/fileHelper");

// Create Skill
exports.createSkill = async (req, res) => {
  console.log('all')
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const { name, category, level, percentage, yearsOfExperience, order } =
      req.body;

    // Get icon path (uploaded file or URL)
    const icon = req.file?.path || req.body.icon;

    // Create skill
    const skill = await Skill.create({
      name,
      category,
      level,
      percentage: percentage ? Number(percentage) : undefined,
      icon,
      yearsOfExperience: yearsOfExperience
        ? Number(yearsOfExperience)
        : undefined,
      order: order ? Number(order) : 0,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: skill,
      message: "Skill created successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create skill",
      error: error.message,
    });
  }
};

exports.getAllSkills = async (req, res) => {
  console.log('all')
  try {
    const skill = await Skill.find().sort({ createdAt: -1 });

    if (!skill) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Skill section not found" });
    }
    res.status(StatusCodes.OK).json({ success: true, data: skill });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch skills",
      error: error.message,
    });
  }
};

exports.getSkillByID = async (req, res) => {
  const {id} = req.params;
 

  try {
    const skill = await Skill.findById(id);

    if (!skill) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Skill section not found" });
    } else {
      res.status(StatusCodes.OK).json({ success: true, data: skill });
    }
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// Get Skills by Category
exports.getSkillsByCategory = async (req, res) => {
  const { category } = req.params;

  try {
    const skills = await Skill.find({
      category,
      isActive: true,
    }).sort({ order: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch skills by category",
      error: error.message,
    });
  }
};

// Get Skills by Level
exports.getSkillsByLevel = async (req, res) => {
  const { level } = req.params;
  

  try {
    const skills = await Skill.find({
      level,
      isActive: true,
    }).sort({ order: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch skills by level",
      error: error.message,
    });
  }
};

// Get Skills Grouped by Category
exports.getSkillsGroupedByCategory = async (req, res) => {
  try {
    const skills = await Skill.aggregate([
      { $match: { isActive: true } },
      { $sort: { order: 1 } },
      {
        $group: {
          _id: "$category",
          skills: { $push: "$$ROOT" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(StatusCodes.OK).json({
      success: true,
      data: skills,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch grouped skills",
      error: error.message,
    });
  }
};

// Update Skill
exports.updateSkill = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing skill
    const existingSkill = await Skill.findById(id);

    if (!existingSkill) {
      // Clean up uploaded file
      if (req.file) {
        deleteFile(req.file.path);
      }

      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Skill not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle icon upload
    if (req.file) {
      deleteFile(existingSkill.icon);
      updateData.icon = req.file.path;
    }

    // Convert number fields
    if (updateData.percentage !== undefined) {
      updateData.percentage = Number(updateData.percentage);
    }
    if (updateData.yearsOfExperience !== undefined) {
      updateData.yearsOfExperience = Number(updateData.yearsOfExperience);
    }
    if (updateData.order !== undefined) {
      updateData.order = Number(updateData.order);
    }

    // Convert boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }

    // Update skill
    const skill = await Skill.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: skill,
      message: "Skill updated successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update skill",
      error: error.message,
    });
  }
};

// Delete Skill
exports.deleteSkill = async (req, res) => {
  const { id } = req.params;

  try {
    const skill = await Skill.findById(id);

    if (!skill) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Skill not found",
      });
    }

    // Delete associated file
    deleteFile(skill.icon);

    // Delete skill
    await Skill.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to delete skill",
      error: error.message,
    });
  }
};

// Get All Categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Skill.distinct("category");

    res.status(StatusCodes.OK).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch categories",
      error: error.message,
    });
  }
};

// Get All Levels
exports.getLevels = async (req, res) => {
  try {
    const levels = await Skill.distinct("level");

    res.status(StatusCodes.OK).json({
      success: true,
      data: levels,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch levels",
      error: error.message,
    });
  }
};

// Get Skill Statistics
exports.getSkillStats = async (req, res) => {
  try {
    const stats = await Skill.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalSkills: { $sum: 1 },
          averagePercentage: { $avg: "$percentage" },
          totalExperience: { $sum: "$yearsOfExperience" },
          categories: { $addToSet: "$category" },
          expertSkills: {
            $sum: { $cond: [{ $eq: ["$level", "Expert"] }, 1, 0] },
          },
          advancedSkills: {
            $sum: { $cond: [{ $eq: ["$level", "Advanced"] }, 1, 0] },
          },
        },
      },
    ]);

    res.status(StatusCodes.OK).json({
      success: true,
      data: stats[0] || {},
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch skill statistics",
      error: error.message,
    });
  }
};
