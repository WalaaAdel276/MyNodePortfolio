const {
  createContact,
  getAllContacts,
  getContactByID,
  updateContact,
  toggleActive,
  deleteContact,
  getActiveContact,
} = require("./contactController");

const ContactRouter = require("express").Router();
const upload = require('../../Configuration/multerConfig')

// Create contact info
ContactRouter.post("/",  upload.none(),createContact);

// Get active contact info
ContactRouter.get("/active", getActiveContact);

// Get all contact info or by ID
ContactRouter.get("/", getAllContacts);
ContactRouter.get("/:id", getContactByID);

// Update contact info
ContactRouter.put("/:id", upload.none(), updateContact);

// Toggle active status
ContactRouter.patch("/toggle-active/:id", toggleActive);

// Delete contact info
ContactRouter.delete("/:id", deleteContact);

module.exports = ContactRouter;
