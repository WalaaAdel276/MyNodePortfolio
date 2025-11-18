const linkRouter = require("express").Router();
const upload = require("../../Configuration/multerConfig");
const {
  createLink,
  bulkCreateLinks,
  getActiveLinks,
  getPlatforms,
  getLinksByPlatform,
  getLinkByID,
  updateLink,
  toggleActive,
  deleteLink,
  getAllLinks,
} = require("./linksController");

// Create link (with optional icon upload)
linkRouter.post("/", upload.single("icon"), createLink);

// Bulk create links
linkRouter.post("/bulk", bulkCreateLinks);

// Get active links only
linkRouter.get("/active", getActiveLinks);

// Get all platforms
linkRouter.get("/platforms", getPlatforms);

// Get links by platform
linkRouter.get("/platform/:platform", getLinksByPlatform);
linkRouter.get("/", getAllLinks);
// Get all links or link by ID (optional param)
linkRouter.get("/:id", getLinkByID);

// Update link
linkRouter.put("/:id", upload.single("icon"), updateLink);

// Toggle active status
linkRouter.patch("/toggle-active/:id", toggleActive);

// Delete link
linkRouter.delete("/:id", deleteLink);

module.exports = linkRouter;
