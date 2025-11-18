const Service = require("./servicesSchema");
const { StatusCodes } = require("http-status-codes");
const { deleteFile } = require("../../Utils/fileHelper");

// Create Service
exports.createService = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Request body is empty",
      });
    }

    const { title, description, features, price, order } = req.body;

    // Get icon path (uploaded file or URL)
    const icon = req.file?.path || req.body.icon;

    if (!icon) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: "Icon is required",
      });
    }

    // Parse features if it's a string
    const featuresArray =
      typeof features === "string"
        ? features.split(",").map((feature) => feature.trim())
        : features;

    // Create service
    const service = await Service.create({
      title,
      description,
      icon,
      features: featuresArray,
      price,
      order: order ? Number(order) : 0,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: service,
      message: "Service created successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create service",
      error: error.message,
    });
  }
};

// Get All Services (No Filters)
exports.getAllServices = async (req, res) => {
  try {
    const services = await Service.find().sort({ order: 1, createdAt: -1 });

    if (!services || services.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No services found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
};

// Get All Services (With Filters and Optional ID)
exports.getServiceByID = async (req, res) => {
  const { id } = req.params;

  try {
    const services = await Service.findById(id);

    if (!services) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Service not found",
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      data: services,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch services",
      error: error.message,
    });
  }
};
// Get Active Services Only
exports.getActiveServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ order: 1 });

    if (!services || services.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No active services found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch active services",
      error: error.message,
    });
  }
};

// Get Featured Services (first N services)
exports.getFeaturedServices = async (req, res) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 3;

    const services = await Service.find({ isActive: true })
      .sort({ order: 1 })
      .limit(limit);

    if (!services || services.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "No featured services found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch featured services",
      error: error.message,
    });
  }
};

// Update Service
exports.updateService = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing service
    const existingService = await Service.findById(id);

    if (!existingService) {
      // Clean up uploaded file
      if (req.file) {
        deleteFile(req.file.path);
      }

      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Service not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle icon upload
    if (req.file) {
      deleteFile(existingService.icon);
      updateData.icon = req.file.path;
    }

    // Parse features if it's a string
    if (updateData.features && typeof updateData.features === "string") {
      updateData.features = updateData.features
        .split(",")
        .map((feature) => feature.trim());
    }

    // Convert number fields
    if (updateData.order !== undefined) {
      updateData.order = Number(updateData.order);
    }

    // Convert boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }

    // Update service
    const service = await Service.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: service,
      message: "Service updated successfully",
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update service",
      error: error.message,
    });
  }
};

// Delete Service
exports.deleteService = async (req, res) => {
  const { id } = req.params;

  try {
    const service = await Service.findById(id);

    if (!service) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Service not found",
      });
    }

    // Delete associated file
    deleteFile(service.icon);

    // Delete service
    await Service.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to delete service",
      error: error.message,
    });
  }
};
