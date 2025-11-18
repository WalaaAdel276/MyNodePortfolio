const Contact = require("./contactSchema");

const { StatusCodes } = require("http-status-codes");

// Create Contact Info
exports.createContact = async (req, res) => {
  try {
   
    const {
      title,
      description,
      email,
      phone,
      address,
      availability,
      responseTime,
    } = req.body;

    // Parse address if it's a JSON string
    let addressObj = address;
    if (typeof address === "string") {
      try {
        addressObj = JSON.parse(address);
      } catch (e) {
        addressObj = address;
      }
    }

    // Create contact info
    const contact = await Contact.create({
      title,
      description,
      email,
      phone,
      address: addressObj,
      availability,
      responseTime,
    });

    res.status(StatusCodes.CREATED).json({
      success: true,
      data: contact,
      message: "Contact info created successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to create contact info",
      error: error.message,
    });
  }
};

// Get Active Contact Info
exports.getActiveContact = async (req, res) => {
  try {
    const contact = await Contact.find({ isActive: true });

    if (!contact) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Contact info not found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch contact info",
      error: error.message,
    });
  }
};

// Get All Contact Info
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });

    if (!contacts) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Contact info not found",
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch contact info",
      error: error.message,
    });
  }
};
exports.getContactByID = async (req, res) => {
  const { id } = req.params;

  try {
    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "contact not found",
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch contact",
      error: error.message,
    });
  }
};

// Update Contact Info
exports.updateContact = async (req, res) => {
  const { id } = req.params;

  try {
    // Find existing contact
    const existingContact = await Contact.findById(id);

    if (!existingContact) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Contact info not found",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Parse address if it's a JSON string
    if (updateData.address && typeof updateData.address === "string") {
      try {
        updateData.address = JSON.parse(updateData.address);
      } catch (e) {
        // Keep as is if not valid JSON
      }
    }

    // Convert boolean fields
    if (updateData.isActive !== undefined) {
      updateData.isActive =
        updateData.isActive === "true" || updateData.isActive === true;
    }

    // Update contact
    const contact = await Contact.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: contact,
      message: "Contact info updated successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to update contact info",
      error: error.message,
    });
  }
};

// Delete Contact Info
exports.deleteContact = async (req, res) => {
  const { id } = req.params;

  try {
    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Contact info not found",
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: "Contact info deleted successfully",
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to delete contact info",
      error: error.message,
    });
  }
};

// Toggle Active Status
exports.toggleActive = async (req, res) => {
  const { id } = req.params;

  try {
    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: "Contact info not found",
      });
    }

    // If activating this contact, deactivate all others
    if (!contact.isActive) {
      await Contact.updateMany({ _id: { $ne: id } }, { isActive: false });
    }

    contact.isActive = !contact.isActive;
    await contact.save();

    res.status(StatusCodes.OK).json({
      success: true,
      data: contact,
      message: `Contact info ${
        contact.isActive ? "activated" : "deactivated"
      } successfully`,
    });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Failed to toggle active status",
      error: error.message,
    });
  }
};
