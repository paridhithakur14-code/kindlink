const express = require("express");
const router = express.Router();
const {
  getAnimals, getAnimalStats, getOrganisationAnimals, createAnimal, applyForAdoption,
  getMyApplications, getOrganisationApplications, updateApplicationStatus
} = require("../controllers/adoptionController");
const { protect } = require("../middleware/authMiddleware");
const { protectOrganisation } = require("../middleware/organisationAuthMiddleware");

router.get("/", getAnimals);
router.get("/stats", getAnimalStats);
router.post("/apply", protect, applyForAdoption);
router.get("/my-applications", protect, getMyApplications);
router.get("/organisation/animals", protectOrganisation, getOrganisationAnimals);
router.get("/organisation/applications", protectOrganisation, getOrganisationApplications);
router.patch("/organisation/applications/:applicationId", protectOrganisation, updateApplicationStatus);
router.post("/", protectOrganisation, createAnimal);

module.exports = router;
