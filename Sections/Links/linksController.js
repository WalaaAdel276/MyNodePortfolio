const Link = require('./linksSchema');
const { StatusCodes } = require('http-status-codes');
const { deleteFile } = require('../../Utils/fileHelper');

// Create Link
exports.createLink = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({ 
        success: false, 
        message: 'Request body is empty' 
      });
    }

    const {
      platform,
      url,
      username,
      order,
    } = req.body;

    // Get icon path (uploaded file or URL)
    const icon = req.file?.path || req.body.icon;

    // Create link
    const link = await Link.create({
      platform,
      url,
      icon,
      username,
      order: order ? Number(order) : 0,
    });

    res.status(StatusCodes.CREATED).json({ 
      success: true, 
      data: link, 
      message: 'Link created successfully' 
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({ 
      success: false, 
      message: 'Failed to create link', 
      error: error.message 
    });
  }
};

// Get All Links
exports.getAllLinks = async (req, res) => {
  console.log('all')
  try {
    const link = await Link.find().sort({ createdAt: -1 });

    if (!link) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Link section not found" });
    }
    res.status(StatusCodes.OK).json({ success: true, data: link });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch Links ",
      error: error.message,
    });
  }
};

exports.getLinkByID = async (req, res) => {
  const {id} = req.params;
 
  try {
    const link = await Link.findById(id);

    if (!link) {
      return res
        .status(StatusCodes.BAD_REQUEST)
        .json({ success: false, message: "Link section not found" });
    } else {
      res.status(StatusCodes.OK).json({ success: true, data: link });
    }
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// Get Active Links Only
exports.getActiveLinks = async (req, res) => {
  try {
    const links = await Link.find({ isActive: true }).sort({ order: 1 });

    res.status(StatusCodes.OK).json({ 
      success: true, 
      count: links.length,
      data: links 
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      success: false, 
      message: 'Failed to fetch active links', 
      error: error.message 
    });
  }
};

// Get Links by Platform
exports.getLinksByPlatform = async (req, res) => {
  const { platform } = req.params;

  try {
    const links = await Link.find({ 
      platform: { $regex: new RegExp(`^${platform}$`, 'i') },
      isActive: true 
    }).sort({ order: 1 });

    if (!links || links.length === 0) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: `No links found for platform: ${platform}`,
      });
    }

    res.status(StatusCodes.OK).json({ 
      success: true, 
      count: links.length,
      data: links 
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      success: false, 
      message: 'Failed to fetch links by platform', 
      error: error.message 
    });
  }
};

// Get All Platforms
exports.getPlatforms = async (req, res) => {
  try {
    const platforms = await Link.distinct('platform');

    res.status(StatusCodes.OK).json({ 
      success: true, 
      count: platforms.length,
      data: platforms 
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      success: false, 
      message: 'Failed to fetch platforms', 
      error: error.message 
    });
  }
};

// Update Link
exports.updateLink = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing link
    const existingLink = await Link.findById(id);

    if (!existingLink) {
      // Clean up uploaded file
      if (req.file) {
        deleteFile(req.file.path);
      }

      return res.status(StatusCodes.NOT_FOUND).json({ 
        success: false, 
        message: 'Link not found' 
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle icon upload
    if (req.file) {
      deleteFile(existingLink.icon);
      updateData.icon = req.file.path;
    }

    // Convert number fields
    if (updateData.order !== undefined) {
      updateData.order = Number(updateData.order);
    }

    // Convert boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive = updateData.isActive === 'true' || updateData.isActive === true;
    }

    // Update link
    const link = await Link.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(StatusCodes.OK).json({ 
      success: true, 
      data: link, 
      message: 'Link updated successfully' 
    });

  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      deleteFile(req.file.path);
    }

    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Failed to update link',
      error: error.message,
    });
  }
};

// Delete Link
exports.deleteLink = async (req, res) => {
  const { id } = req.params;

  try {
    const link = await Link.findById(id);

    if (!link) {
      return res.status(StatusCodes.NOT_FOUND).json({ 
        success: false, 
        message: 'Link not found' 
      });
    }

    // Delete associated file
    deleteFile(link.icon);

    // Delete link
    await Link.findByIdAndDelete(id);

    res.status(StatusCodes.OK).json({ 
      success: true, 
      message: 'Link deleted successfully' 
    });

  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Failed to delete link',
      error: error.message,
    });
  }
};

// Bulk Create Links
exports.bulkCreateLinks = async (req, res) => {
  try {
    const { links } = req.body;

    if (!links || !Array.isArray(links) || links.length === 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({ 
        success: false, 
        message: 'Links array is required' 
      });
    }

    const createdLinks = await Link.insertMany(links);

    res.status(StatusCodes.CREATED).json({ 
      success: true, 
      count: createdLinks.length,
      data: createdLinks, 
      message: 'Links created successfully' 
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({ 
      success: false, 
      message: 'Failed to create links', 
      error: error.message 
    });
  }
};

// Toggle Active Status
exports.toggleActive = async (req, res) => {
  const { id } = req.params;

  try {
    const link = await Link.findById(id);

    if (!link) {
      return res.status(StatusCodes.NOT_FOUND).json({ 
        success: false, 
        message: 'Link not found' 
      });
    }

    link.isActive = !link.isActive;
    await link.save();

    res.status(StatusCodes.OK).json({ 
      success: true, 
      data: link,
      message: `Link ${link.isActive ? 'activated' : 'deactivated'} successfully` 
    });

  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Failed to toggle active status',
      error: error.message,
    });
  }
};