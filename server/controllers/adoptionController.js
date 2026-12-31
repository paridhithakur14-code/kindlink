const mongoose = require("mongoose");
const AdoptionAnimal = require("../models/AdoptionAnimal");
const AdoptionApplication = require("../models/AdoptionApplication");

const getAnimals = async (req, res) => {
  try {
    const filter = { status: "available" };
    if (req.query.type && req.query.type !== "all") filter.type = req.query.type;
    if (req.query.location && req.query.location !== "all") {
      filter.location = new RegExp(`^${String(req.query.location).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (req.query.search) {
      const search = String(req.query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.name = new RegExp(search, "i");
    }
    const animals = await AdoptionAnimal.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: animals.length, animals });
  } catch (error) {
    console.error("Get Adoption Animals Error:", error);
    res.status(500).json({ success: false, message: "Unable to load adoption listings" });
  }
};

const getAnimalStats = async (req, res) => {
  try {
    const [available, adopted, pending] = await Promise.all([
      AdoptionAnimal.countDocuments({ status: "available" }),
      AdoptionAnimal.countDocuments({ status: "adopted" }),
      AdoptionAnimal.countDocuments({ status: "pending" })
    ]);
    const shelters = await AdoptionAnimal.distinct("shelter");
    res.json({ success: true, stats: { available, adopted, pending, shelters: shelters.length } });
  } catch (error) {
    console.error("Adoption Stats Error:", error);
    res.status(500).json({ success: false, message: "Unable to load adoption statistics" });
  }
};

const getOrganisationAnimals = async (req, res) => {
  try {
    const animals = await AdoptionAnimal.find({ organisation: req.organisation._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: animals.length, animals });
  } catch (error) {
    console.error("Organisation Adoption Listings Error:", error);
    res.status(500).json({ success: false, message: "Unable to load your adoption listings" });
  }
};

const createAnimal = async (req, res) => {
  try {
    const { name, type, breed, age, gender, description, location, image, shelter, contact } = req.body;
    const animal = await AdoptionAnimal.create({
      name, type, breed, age, gender, description, location, image, shelter, contact,
      organisation: req.organisation._id
    });
    res.status(201).json({ success: true, animal });
  } catch (error) {
    console.error("Create Adoption Animal Error:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const applyForAdoption = async (req, res) => {
  try {
    const { animalId, message, phone, address, experience } = req.body;
    if (!mongoose.isValidObjectId(animalId)) {
      return res.status(400).json({ success: false, message: "A valid animal is required" });
    }
    if (!message?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({ success: false, message: "Message, phone and address are required" });
    }
    const animal = await AdoptionAnimal.findOne({ _id: animalId, status: "available" });
    if (!animal) return res.status(404).json({ success: false, message: "This animal is no longer available" });
    if (!animal.organisation) {
      return res.status(409).json({ success: false, message: "This listing is not linked to an organisation yet. Please contact the shelter directly." });
    }
    const application = await AdoptionApplication.create({
      animal: animal._id,
      user: req.user._id,
      organisation: animal.organisation,
      message, phone, address, experience
    });
    await AdoptionAnimal.updateOne({ _id: animal._id }, { $set: { status: "pending" } });
    const populated = await AdoptionApplication.findById(application._id)
      .populate("animal", "name type breed image")
      .populate("user", "name email");
    res.status(201).json({ success: true, message: "Adoption application submitted", application: populated });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "You have already applied for this animal" });
    console.error("Adoption Application Error:", error);
    res.status(500).json({ success: false, message: "Unable to submit adoption application" });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await AdoptionApplication.find({ user: req.user._id })
      .populate("animal", "name type breed image location status")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    console.error("My Adoption Applications Error:", error);
    res.status(500).json({ success: false, message: "Unable to load your adoption applications" });
  }
};

const getOrganisationApplications = async (req, res) => {
  try {
    const applications = await AdoptionApplication.find({ organisation: req.organisation._id })
      .populate("animal", "name type breed image location")
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: applications.length, applications });
  } catch (error) {
    console.error("Organisation Adoption Applications Error:", error);
    res.status(500).json({ success: false, message: "Unable to load adoption applications" });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, organisationNote = "" } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be approved or rejected" });
    }
    const application = await AdoptionApplication.findOne({
      _id: req.params.applicationId,
      organisation: req.organisation._id
    });
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });
    if (application.status !== "pending") {
      return res.status(409).json({ success: false, message: "This application has already been processed" });
    }
    application.status = status;
    application.organisationNote = organisationNote;
    await application.save();

    if (status === "approved") {
      await AdoptionAnimal.updateOne({ _id: application.animal }, { $set: { status: "adopted" } });
      await AdoptionApplication.updateMany(
        { animal: application.animal, _id: { $ne: application._id }, status: "pending" },
        { $set: { status: "rejected", organisationNote: "Another application was approved." } }
      );
    } else {
      const remaining = await AdoptionApplication.countDocuments({
        animal: application.animal, status: "pending", _id: { $ne: application._id }
      });
      if (!remaining) await AdoptionAnimal.updateOne({ _id: application.animal, status: "pending" }, { $set: { status: "available" } });
    }
    res.json({ success: true, message: `Application ${status}`, application });
  } catch (error) {
    console.error("Update Adoption Application Error:", error);
    res.status(500).json({ success: false, message: "Unable to update application" });
  }
};

module.exports = {
  getAnimals, getAnimalStats, getOrganisationAnimals, createAnimal, applyForAdoption,
  getMyApplications, getOrganisationApplications, updateApplicationStatus
};
