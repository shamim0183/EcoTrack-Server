/**
 * Seed EcoTrack with sample challenges, tips and events.
 * Usage: MONGO_URI="mongodb+srv://..." node scripts/seed-sample-data.js
 * Skips any collection that already has data.
 */
require("dotenv").config()
const { MongoClient } = require("mongodb")

const OWNER = "shaaamim.hossaaain@gmail.com"
const img = (id) => `https://images.unsplash.com/${id}?w=800`
const day = 24 * 60 * 60 * 1000
const now = Date.now()
const iso = (offsetDays) => new Date(now + offsetDays * day)

const challenges = [
  {
    title: "Plastic-Free Week",
    category: "Waste Reduction",
    description: "Avoid single-use plastic for seven days: carry a reusable bottle, bag and coffee cup, and choose package-free groceries wherever possible.",
    duration: 7, target: "Zero single-use plastic for 7 days", impactMetric: "2 kg plastic",
    participants: 148, featured: true, imageUrl: img("photo-1611284446314-60a58ac0deb9"),
    startDate: iso(-3), endDate: iso(4),
  },
  {
    title: "Bike to Work Month",
    category: "Sustainable Transport",
    description: "Swap car or ride-share trips for cycling or walking at least three days a week. Track your kilometres and see the emissions you avoid.",
    duration: 30, target: "12 car-free commutes", impactMetric: "45 L fuel",
    participants: 96, featured: true, imageUrl: img("photo-1485965120184-e220f721d03e"),
    startDate: iso(-10), endDate: iso(20),
  },
  {
    title: "Shorter Showers Challenge",
    category: "Water Conservation",
    description: "Keep every shower under five minutes and turn off the tap while brushing. Small habits add up to thousands of litres saved.",
    duration: 14, target: "Every shower under 5 minutes", impactMetric: "300 L water",
    participants: 211, featured: true, imageUrl: img("photo-1507525428034-b723cf961d3e"),
    startDate: iso(-5), endDate: iso(9),
  },
  {
    title: "Unplug & Save Energy",
    category: "Energy Saving",
    description: "Switch off devices at the wall, use natural light during the day and set your AC two degrees warmer to cut household energy use.",
    duration: 21, target: "Reduce electricity bill by 15%", impactMetric: "25 kWh energy",
    participants: 134, imageUrl: img("photo-1509391366360-2e959784a276"),
    startDate: iso(-2), endDate: iso(19),
  },
  {
    title: "Community Clean-Up Drive",
    category: "Waste Reduction",
    description: "Join neighbours to clean a local park, riverbank or street. Sort what you collect for recycling and share before-and-after photos.",
    duration: 1, target: "Collect 10 bags of litter", impactMetric: "5 kg waste",
    participants: 72, imageUrl: img("photo-1532996122724-e3c354a0b15b"),
    startDate: iso(-1), endDate: iso(13),
  },
  {
    title: "Plant a Tree Pledge",
    category: "Green Living",
    description: "Plant at least one native tree in your community or home garden and care for it through its first month.",
    duration: 30, target: "Plant and nurture 1 tree", impactMetric: "20 kg CO2",
    participants: 88, imageUrl: img("photo-1542601906990-b4d3fb778b09"),
    startDate: iso(-7), endDate: iso(23),
  },
  {
    title: "Public Transport Week",
    category: "Sustainable Transport",
    description: "Use buses, trains or shared rides for every trip this week and discover routes that save both money and emissions.",
    duration: 7, target: "No private car trips for 7 days", impactMetric: "20 L fuel",
    participants: 57, imageUrl: img("photo-1473341304170-971dccb5ac1e"),
    startDate: iso(-2), endDate: iso(5),
  },
  {
    title: "Rainwater Harvesting Starter",
    category: "Water Conservation",
    description: "Set up a simple rain barrel or bucket system and reuse the water for plants and cleaning during the rainy season.",
    duration: 30, target: "Collect 200 L of rainwater", impactMetric: "200 L water",
    participants: 41, imageUrl: img("photo-1466611653911-95081537e5b7"),
    startDate: iso(-4), endDate: iso(26),
  },
].map((c) => ({ ...c, createdBy: OWNER, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }))

const tips = [
  ["Carry a reusable shopping bag", "Keep a foldable bag in your backpack or car so you never need a plastic one at checkout.", "Waste Reduction", 42],
  ["Fix leaking taps quickly", "A dripping tap can waste over 5,000 litres a year. Replacing a washer is cheap and takes minutes.", "Water Conservation", 35],
  ["Switch to LED bulbs", "LEDs use up to 80% less energy than old bulbs and last many years longer.", "Energy Saving", 51],
  ["Combine your errands", "Plan one trip for several errands instead of many short ones to save fuel and time.", "Sustainable Transport", 27],
  ["Compost your kitchen scraps", "Fruit and vegetable peels make rich compost for plants and keep waste out of landfill.", "Waste Reduction", 38],
  ["Air-dry your laundry", "Skipping the dryer on sunny days saves energy and keeps clothes in better shape.", "Energy Saving", 24],
].map(([title, content, category, upvotes], i) => ({
  title, content, category, upvotes,
  author: OWNER, authorName: "Md Shamim Hossain",
  createdAt: new Date(now - i * day).toISOString(),
}))

const events = [
  ["Riverbank Clean-Up Morning", "Help clear plastic and litter from the riverbank. Gloves, bags and refreshments provided.", 6, "Hatirjheel Lake, Dhaka", "EcoTrack Volunteers", 60, 34],
  ["Urban Tree Planting Day", "Plant native saplings along city streets and learn how to care for young trees.", 13, "Ramna Park, Dhaka", "Green Dhaka Initiative", 80, 51],
  ["Zero-Waste Living Workshop", "A hands-on session on composting, refills and cutting household waste.", 20, "Online (Zoom)", "EcoTrack Community", 150, 87],
  ["Cycle for Clean Air Rally", "A friendly group ride to promote cycling and cleaner air in the city.", 34, "Manik Mia Avenue, Dhaka", "Dhaka Cycling Club", 120, 66],
].map(([title, description, inDays, location, organizer, maxParticipants, currentParticipants]) => ({
  title, description, date: iso(inDays), location, organizer, maxParticipants, currentParticipants,
}))

;(async () => {
  const client = new MongoClient(process.env.MONGO_URI)
  await client.connect()
  const db = client.db("ecotrack")
  for (const [name, docs] of [["challenges", challenges], ["tips", tips], ["events", events]]) {
    const count = await db.collection(name).countDocuments()
    if (count > 0) { console.log(`${name}: already has ${count}, skipped`); continue }
    const r = await db.collection(name).insertMany(docs)
    console.log(`${name}: inserted ${r.insertedCount}`)
  }
  await client.close()
})().catch((e) => { console.error(e.message); process.exit(1) })
