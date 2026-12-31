const express = require("express");
const router = express.Router();
const { getOrganisations, getPublicStats } = require("../controllers/publicController");

router.get("/organisations", getOrganisations);
router.get("/stats", getPublicStats);

module.exports = router;
