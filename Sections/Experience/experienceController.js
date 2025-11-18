const Experience = require("./experienceSchema");
const { StatusCodes } = require("http-status-codes");

const { deleteFile } = require("../../Utils/fileHelper");

// Create Experience
exports.createExperience = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const {
      company,
      position,
      location,
      startDate,
      endDate,
      current,
      description,
      responsibilities,
      technologies,
      order,
    } = req.body;

    // Get company logo path (uploaded file or URL)
    const companyLogo = req.file?.path || req.body.companyLogo;

    // Parse arrays if they're strings
    const responsibilitiesArray =
      typeof responsibilities === "string"
        ? responsibilities.split(",").map((item) => item.trim())
        : responsibilities;

    const technologiesArray =
      typeof technologies === "string"
        ? technologies.split(",").map((item) => item.trim())
        : technologies;

    // If current is true, endDate should be null
    const experienceData = {
      company,
      position,
      location,
      startDate,
      endDate: current === "true" || current === true ? null : endDate,
      current: current === "true" || current === true,
      description,
      responsibilities: responsibilitiesArray,
      technologies: technologiesArray,
      companyLogo,
      order: order ? Number(order) : 0,
    };

    // Create experience
    const experience = await Experience.create(experienceData);

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: experience,
      message: "Experience created successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create experience",
      error: error.message,
    });
  }
};

// Get All Experiences
exports.getAllExperiences = async (req, res) => {
  let experiences;
  try {
    // Get all experiences with filters
    const {
      company,
      position,
      current,
      isActive,
      search,
      startYear,
      endYear,
      page = 1,
      limit = 100,
      sortBy = "startDate",
      order = "desc",
    } = req.query;

    // Build filter
    const filter = {};

    if (company) {
      filter.company = { $regex: new RegExp(company, "i") };
    }
    if (position) {
      filter.position = { $regex: new RegExp(position, "i") };
    }
    if (current !== undefined) {
      filter.current = current === "true";
    }
    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    if (search) {
      filter.$or = [
        { company: { $regex: search, $options: "i" } },
        { position: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { technologies: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // Date range filter
    if (startYear) {
      filter.startDate = {
        $gte: new Date(`${startYear}-01-01`),
        $lte: new Date(`${startYear}-12-31`),
      };
    }
    if (endYear) {
      filter.endDate = {
        $gte: new Date(`${endYear}-01-01`),
        $lte: new Date(`${endYear}-12-31`),
      };
    }

    // Execute query
    experiences = await Experience.find(filter)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ [sortBy]: order === "desc" ? -1 : 1 });

    const total = await Experience.countDocuments(filter);

    if (!experiences || experiences.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No experiences found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: experiences.length,
      total,
      data: experiences,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch experiences",
      error: error.message,
    });
  }
};

// Get All Experiences (No Filters)
exports.getExperienceByID = async (req, res) => {
  const { id } = req.params;

  try {
    const experience = await Experience.findById(id);

    if (!experience) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Experience not found",
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      data: experience,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch experience",
      error: error.message,
    });
  }
};

// Get Active Experiences Only
exports.getActiveExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find({ isActive: true }).sort({
      startDate: -1,
      order: 1,
    });

    if (!experiences || experiences.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No active experiences found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch active experiences",
      error: error.message,
    });
  }
};

// Get Current Experiences
exports.getCurrentExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find({
      current: true,
      isActive: true,
    }).sort({ startDate: -1 });

    if (!experiences || experiences.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No current experiences found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch current experiences",
      error: error.message,
    });
  }
};

// Get Experiences by Company
exports.getExperiencesByCompany = async (req, res) => {
  const { company } = req.params;

  try {
    const experiences = await Experience.find({
      company: { $regex: new RegExp(`^${company}$`, "i") },
      isActive: true,
    }).sort({ startDate: -1 });

    if (!experiences || experiences.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: `No experiences found for company: ${company}`,
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch experiences by company",
      error: error.message,
    });
  }
};

// Get Experience Timeline (grouped by year)
exports.getExperienceTimeline = async (req, res) => {
  try {
    const timeline = await Experience.aggregate([
      { $match: { isActive: true } },
      {
        $addFields: {
          year: { $year: "$startDate" },
        },
      },
      { $sort: { startDate: -1 } },
      {
        $group: {
          _id: "$year",
          experiences: { $push: "$$ROOT" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    res.status(StatusCodes.OK).json({
      success: true,
      data: timeline,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch experience timeline",
      error: error.message,
    });
  }
};

// Update Experience
exports.updateExperience = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing experience
    const existingExperience = await Experience.findById(id);

    if (!existingExperience) {
      // Clean up uploaded file
      if (req.file) {
        deleteFile(req.file.path);
      }

      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Experience not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle company logo upload
    if (req.file) {
      deleteFile(existingExperience.companyLogo);
      updateData.companyLogo = req.file.path;
    }

    // Parse arrays if they're strings
    if (
      updateData.responsibilities &&
      typeof updateData.responsibilities === "string"
    ) {
      updateData.responsibilities = updateData.responsibilities
        .split(",")
        .map((item) => item.trim());
    }
    if (
      updateData.technologies &&
      typeof updateData.technologies === "string"
    ) {
      updateData.technologies = updateData.technologies
        .split(",")
        .map((item) => item.trim());
    }

    // Convert boolean and number fields
    if (updateData.current !== undefined) {
      updateData.current =
        updateData.current === "true" || updateData.current === true;
      // If setting to current, clear endDate
      if (updateData.current) {
        updateData.endDate = null;
      }
    }
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }
    if (updateData.order !== undefined) {
      updateData.order = Number(updateData.order);
    }

    // Update experience
    const experience = await Experience.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: experience,
      message: "Experience updated successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update experience",
      error: error.message,
    });
  }
};

// Delete Experience
exports.deleteExperience = async (req, res) => {
  const { id } = req.params;

  try {
    const experience = await Experience.findById(id);

    if (!experience) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Experience not found",
      });
    }

    // Delete associated file
    deleteFile(experience.companyLogo);

    // Delete experience
    await Experience.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Experience deleted successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to delete experience",
      error: error.message,
    });
  }
};

// Get Experience Statistics
exports.getExperienceStats = async (req, res) => {
  try {
    const stats = await Experience.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          totalExperiences: { $sum: 1 },
          currentJobs: {
            $sum: { $cond: ["$current", 1, 0] },
          },
          companies: { $addToSet: "$company" },
          totalTechnologies: { $push: "$technologies" },
        },
      },
      {
        $project: {
          totalExperiences: 1,
          currentJobs: 1,
          uniqueCompanies: { $size: "$companies" },
          allTechnologies: {
            $reduce: {
              input: "$totalTechnologies",
              initialValue: [],
              in: { $setUnion: ["$$value", "$$this"] },
            },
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
      message: "Failed to fetch experience statistics",
      error: error.message,
    });
  }
};
