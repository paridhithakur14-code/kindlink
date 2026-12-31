require("dotenv").config();
const mongoose = require("mongoose");
const AdoptionAnimal = require("./models/AdoptionAnimal");

const animals = [
  { name: "Bruno", type: "dog", breed: "Labrador Mix", age: "2 years", gender: "Male", description: "Friendly, playful and comfortable around people. Bruno is looking for a responsible family.", location: "Pune", status: "available", shelter: "Pune Animal Rescue Centre" },
  { name: "Luna", type: "cat", breed: "Indie Cat", age: "1.5 years", gender: "Female", description: "Calm and affectionate. Luna enjoys quiet spaces and gentle companionship.", location: "Mumbai", status: "available", shelter: "Mumbai Animal Care Shelter" },
  { name: "Rocky", type: "dog", breed: "Golden Mix", age: "4 years", gender: "Male", description: "Smart and affectionate. Rocky needs an active home where he can get regular walks.", location: "Mumbai", status: "available", shelter: "Mumbai Animal Care Shelter" }
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB_NAME || "kindlink" });
  const count = await AdoptionAnimal.countDocuments();
  if (count === 0) {
    await AdoptionAnimal.insertMany(animals);
    console.log("Adoption listings added to MongoDB.");
  } else {
    console.log(`Adoption collection already contains ${count} record(s); nothing added.`);
  }
  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });
