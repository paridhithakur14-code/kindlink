// ==========================================
// KINDLINK SERVER
// ==========================================

const express =
    require("express");

const cors =
    require("cors");

const dotenv =
    require("dotenv");

const path =
    require("path");


// ==========================================
// LOAD ENVIRONMENT VARIABLES
// ==========================================

dotenv.config();


// ==========================================
// DATABASE
// ==========================================

const connectDB =
    require("./config/db");

connectDB();


// ==========================================
// ROUTES
// ==========================================

const authRoutes =
    require("./routes/authRoutes");


const organisationAuthRoutes =
    require(
        "./routes/organisationAuthRoutes"
    );


const campaignRoutes =
    require(
        "./routes/campaignRoutes"
    );


const donationRoutes =
    require(
        "./routes/donationRoutes"
    );


const volunteerRoutes =
    require(
        "./routes/volunteerRoutes"
    );

const publicRoutes =
    require(
        "./routes/publicRoutes"
    );

const adoptionRoutes =
    require(
        "./routes/adoptionRoutes"
    );


// ==========================================
// CREATE EXPRESS APP
// ==========================================

const app =
    express();


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
    cors()
);


app.use(
    express.json()
);


app.use(
    express.urlencoded({
        extended: true
    })
);

// Serve the complete KindLink frontend from the same server.
// This removes the common localhost:5500/localhost:5000 CORS/path issue
// when running the project locally.
app.use(express.static(path.join(__dirname, "..")));


// ==========================================
// API ROUTES
// ==========================================


// ==========================================
// USER AUTHENTICATION
// ==========================================

app.use(
    "/api/auth",
    authRoutes
);


// ==========================================
// ORGANISATION AUTHENTICATION
// ==========================================

app.use(
    "/api/organisations/auth",
    organisationAuthRoutes
);


// ==========================================
// CAMPAIGNS
// ==========================================

app.use(
    "/api/campaigns",
    campaignRoutes
);


// ==========================================
// DONATIONS
// ==========================================

app.use(
    "/api/donations",
    donationRoutes
);


// ==========================================
// VOLUNTEERING
// ==========================================

app.use(
    "/api/volunteers",
    volunteerRoutes
);

app.use(
    "/api/public",
    publicRoutes
);

app.use(
    "/api/adoption",
    adoptionRoutes
);


// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "KindLink API is running successfully",
        database: require("mongoose").connection.readyState === 1 ? "connected" : "offline"
    });
});


// ==========================================
// TEST ROUTE
// ==========================================

app.get(
    "/",
    (req, res) => {

        res.json({

            success:
                true,

            message:
                "KindLink API is running successfully"

        });

    }
);


// ==========================================
// SERVER PORT
// ==========================================

const PORT =
    process.env.PORT ||
    5000;


// ==========================================
// START SERVER
// ==========================================

app.listen(
    PORT,
    () => {

        console.log(

            `KindLink server running on port ${PORT}`

        );

    }
);