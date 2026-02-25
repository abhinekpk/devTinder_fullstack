require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/user");

const maleProfiles = [
  ["Liam", "Sharma"],
  ["Noah", "Patel"],
  ["Ethan", "Gupta"],
  ["Mason", "Verma"],
  ["Logan", "Singh"],
  ["Lucas", "Kumar"],
  ["Jacob", "Mehta"],
  ["Henry", "Agarwal"],
  ["David", "Nair"],
  ["James", "Joshi"],
  ["Aiden", "Kapoor"],
  ["Wyatt", "Bose"],
  ["Caleb", "Iyer"],
  ["Owen", "Reddy"],
  ["Ryan", "Mishra"],
  ["Nathan", "Saxena"],
  ["Isaac", "Bhat"],
  ["Julian", "Menon"],
  ["Levi", "Chopra"],
  ["Adrian", "Sethi"],
];

const femaleProfiles = [
  ["Olivia", "Sharma"],
  ["Emma", "Patel"],
  ["Sophia", "Gupta"],
  ["Amelia", "Verma"],
  ["Isabella", "Singh"],
  ["Avery", "Kumar"],
  ["Charlotte", "Mehta"],
  ["Harper", "Agarwal"],
  ["Evelyn", "Nair"],
  ["Abigail", "Joshi"],
  ["Emily", "Kapoor"],
  ["Madison", "Bose"],
  ["Scarlett", "Iyer"],
  ["Victoria", "Reddy"],
  ["Aria", "Mishra"],
  ["Hannah", "Saxena"],
  ["Layla", "Bhat"],
  ["Sofia", "Menon"],
  ["Grace", "Chopra"],
  ["Chloe", "Sethi"],
];

const skillsPool = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express",
  "MongoDB",
  "PostgreSQL",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "GraphQL",
  "Next.js",
  "Tailwind",
  "Python",
  "Java",
  "Go",
  "CI/CD",
];

const aboutTemplates = [
  "Full-stack developer building web products and APIs.",
  "Frontend-focused engineer who enjoys clean UI and state management.",
  "Backend developer interested in scalable systems and databases.",
  "Product-minded developer who likes shipping fast and learning new tools.",
  "Engineer exploring cloud, DevOps, and real-time applications.",
];

const membershipTypes = [null, null, null, "silver", "gold"];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function sampleSkills() {
  const count = randomInt(3, 6);
  const shuffled = [...skillsPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function buildUsers(baseProfiles, gender, startIndex, passwordHash, batchId) {
  const now = new Date();
  return baseProfiles.map(([firstName, lastName], idx) => {
    const seq = startIndex + idx + 1;
    const emailId = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${batchId}.${seq}@example.com`;
    const avatarIndex = ((seq - 1) % 70) + 1;
    const membershipType = membershipTypes[randomInt(0, membershipTypes.length - 1)];
    const isPremium = Boolean(membershipType);

    return {
      firstName,
      lastName,
      emailId,
      password: passwordHash,
      age: randomInt(21, 34),
      gender,
      isPremium,
      membershipType: membershipType || undefined,
      photoUrl:
        gender === "male"
          ? `https://randomuser.me/api/portraits/men/${avatarIndex}.jpg`
          : `https://randomuser.me/api/portraits/women/${avatarIndex}.jpg`,
      about: aboutTemplates[randomInt(0, aboutTemplates.length - 1)],
      skills: sampleSkills(),
      createdAt: now,
      updatedAt: now,
    };
  });
}

async function seedDummyUsers() {
  const mongoUri = process.env.DB_CONNECTION_SECRET;

  if (!mongoUri) {
    throw new Error("DB_CONNECTION_SECRET is not configured");
  }

  await mongoose.connect(mongoUri);

  try {
    const batchId = Date.now();
    const passwordHash = await bcrypt.hash("SeedUsers@123", 10);

    const maleUsers = buildUsers(maleProfiles, "male", 0, passwordHash, batchId);
    const femaleUsers = buildUsers(
      femaleProfiles,
      "female",
      maleUsers.length,
      passwordHash,
      batchId
    );
    const users = [...maleUsers, ...femaleUsers];

    // Use the native collection to bypass the model password-strength validator
    // for bcrypt hashes while still storing login-compatible hashed passwords.
    const result = await User.collection.insertMany(users, { ordered: false });

    const insertedCount = result.insertedCount || Object.keys(result.insertedIds || {}).length;
    console.log(
      `Inserted ${insertedCount} dummy users (male: ${maleUsers.length}, female: ${femaleUsers.length}).`
    );
    console.log("Common login password for seeded users: SeedUsers@123");
  } finally {
    await mongoose.disconnect();
  }
}

seedDummyUsers()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Failed to seed dummy users:", err.message);
    process.exit(1);
  });
