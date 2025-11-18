const Project = require("./projectSchema");
const { StatusCodes } = require("http-status-codes");
const { deleteFile, deleteFiles } = require("../../Utils/fileHelper");

// Create Project
exports.createProject = async (req, res) => {
  try {
    // Check if body exists
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const {
      title,
      description,
      longDescription,
      technologies,
      category,
      liveLink,
      githubLink,
      featured,
      order,
    } = req.body;

    // Get main image
    const image = req.files?.image?.[0]?.path || req.body.image;

    if (!image) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Main project image is required",
      });
    }

    // Get additional images
    const images = req.files?.images?.map((file) => file.path) || [];

    // Parse technologies if it's a string
    const techArray =
      typeof technologies === "string"
        ? technologies.split(",").map((tech) => tech.trim())
        : technologies;

    // Create project
    const project = await Project.create({
      title,
      description,
      longDescription,
      image,
      images,
      technologies: techArray,
      category,
      liveLink,
      githubLink,
      featured: featured === "true" || featured === true,
      order: order ? Number(order) : 0,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: project,
      message: "Project created successfully",
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files?.image) {
      deleteFile(req.files.image[0].path);
    }
    if (req.files?.images) {
      deleteFiles(req.files.images.map((file) => file.path));
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create project",
      error: error.message,
    });
  }
};

// Get All Projects with Filters
exports.getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    if (!projects) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Project section not found" });
    }
    res.status(StatusCodes.OK).json({ success: true, data: projects });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch projects",
      error: error.message,
    });
  }
};

// Get Featured Projects
exports.getFeaturedProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      featured: true,
      isActive: true,
    }).sort({ order: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch featured projects",
      error: error.message,
    });
  }
};

// Get Projects by Category
exports.getProjectsByCategory = async (req, res) => {
  const { category } = req.params;

  try {
    const projects = await Project.find({
      category,
      isActive: true,
    }).sort({ order: 1 });

    res.status(StatusCodes.OK).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch projects by category",
      error: error.message,
    });
  }
};

// Get Project By ID
exports.getProjectById = async (req, res) => {
  const { id } = req.params;

  try {
    const project = await Project.findById(id);

    if (!project) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: project,
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to fetch project",
      error: error.message,
    });
  }
};

// Update Project
exports.updateProject = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing project
    const existingProject = await Project.findById(id);

    if (!existingProject) {
      // Clean up uploaded files
      if (req.files?.image) {
        deleteFile(req.files.image[0].path);
      }
      if (req.files?.images) {
        deleteFiles(req.files.images.map((file) => file.path));
      }

      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Project not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle main image upload
    if (req.files?.image) {
      deleteFile(existingProject.image);
      updateData.image = req.files.image[0].path;
    }

    // Handle additional images upload
    if (req.files?.images) {
      // Delete old images
      deleteFiles(existingProject.images);
      updateData.images = req.files.images.map((file) => file.path);
    }

    // Parse technologies if it's a string
    if (
      updateData.technologies &&
      typeof updateData.technologies === "string"
    ) {
      updateData.technologies = updateData.technologies
        .split(",")
        .map((tech) => tech.trim());
    }

    // Convert boolean and number fields
    if (updateData.featured !== undefined) {
      updateData.featured =
        updateData.featured === "true" || updateData.featured === true;
    }
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }
    if (updateData.order !== undefined) {
      updateData.order = Number(updateData.order);
    }

    // Update project
    const project = await Project.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: project,
      message: "Project updated successfully",
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files?.image) {
      deleteFile(req.files.image[0].path);
    }
    if (req.files?.images) {
      deleteFiles(req.files.images.map((file) => file.path));
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update project",
      error: error.message,
    });
  }
};

// Delete Project
exports.deleteProject = async (req, res) => {
  const { id } = req.params;

  try {
    const project = await Project.findById(id);

    if (!project) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Project not found",
      });
    }

    // Delete associated files
    deleteFile(project.image);
    deleteFiles(project.images);

    // Delete project
    await Project.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      data: id,
      message: "Project deleted successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to delete project",
      error: error.message,
    });
  }
};

// Toggle Featured Status
exports.toggleFeatured = async (req, res) => {
  const { id } = req.params;

  try {
    const project = await Project.findById(id);

    if (!project) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Project not found",
      });
    }

    project.featured = !project.featured;
    await project.save();

    res.status(StatusCodes.OK).json({
      success: true,
      data: project,
      message: `Project ${
        project.featured ? "featured" : "unfeatured"
      } successfully`,
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to toggle featured status",
      error: error.message,
    });
  }
};

// Get All Categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Project.distinct("category");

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
