const Organisation = require("../models/Organisation");
const Campaign = require("../models/Campaign");
const Donation = require("../models/Donation");
const VolunteerOpportunity = require("../models/VolunteerOpportunity");
const VolunteerApplication = require("../models/VolunteerApplication");

const getOrganisations = async (req, res) => {
    try {
        const organisations = await Organisation.find({ verificationStatus: "verified" })
            .select("organisationName organisationType location causes description website verificationStatus createdAt")
            .sort({ createdAt: -1 });
        res.json({ success: true, count: organisations.length, organisations });
    } catch (error) {
        console.error("Get Organisations Error:", error);
        res.status(500).json({ success: false, message: "Unable to load organisations" });
    }
};

const getPublicStats = async (req, res) => {
    try {
        const [organisationCount, campaignCount, volunteerOpportunityCount, donationStats] = await Promise.all([
            Organisation.countDocuments({ verificationStatus: "verified" }),
            Campaign.countDocuments({ status: "active" }),
            VolunteerOpportunity.countDocuments({ status: "active" }),
            Donation.aggregate([
                { $match: { status: "completed" } },
                { $group: { _id: null, total: { $sum: "$amount" } } }
            ])
        ]);

        res.json({
            success: true,
            stats: {
                organisations: organisationCount,
                campaigns: campaignCount,
                volunteerOpportunities: volunteerOpportunityCount,
                fundsRaised: donationStats[0]?.total || 0
            }
        });
    } catch (error) {
        console.error("Public Stats Error:", error);
        res.status(500).json({ success: false, message: "Unable to load platform statistics" });
    }
};

module.exports = { getOrganisations, getPublicStats };
