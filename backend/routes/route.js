const router = require("express").Router();
const Bin = require("../models/Bin");
const Hotspot = require("../models/Hotspot");
const { protect, allowRoles } = require("../middleware/auth");

const km = (a, b) => {
  const R = 6371, rad = x => x * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// Garbage age: Fresh < 24h, Aging 24-72h, Overdue > 72h
const calAge = created => {
  const hours = (Date.now() - new Date(created).getTime()) / 36e5;
  const level = hours >= 72 ? "Overdue" : hours >= 24 ? "Aging" : "Fresh";
  const boost = level === "Overdue" ? 30 : level === "Aging" ? 15 : 0;
  const text = hours < 24
    ? Math.max(0, Math.floor(hours)) + " h"
    : Math.floor(hours / 24) + " d";
  return { ageHours: Math.round(hours), ageLevel: level, ageText: text, boost };
};

router.get("/", protect, allowRoles("admin", "worker"), async (req, res) => {
  const bins = await Bin.find({ fillLevel: { $gte: 81 } });
  const hotspots = await Hotspot.find({ status: { $ne: "Resolved" } });

  let stops = [
    ...bins
      .filter(b => b.location?.coordinates?.length === 2)
      .map(b => ({
        type: "Bin", id: b._id, name: b.binId, detail: b.fillLevel + "% " + b.status,
        lat: b.location.coordinates[1], lng: b.location.coordinates[0],
        score: Math.round(0.7 * b.fillLevel + 0.3 * (b.fillLevel > 95 ? 100 : 0)),
        ageText: "-", ageLevel: null
      })),
    ...hotspots.map(h => {
      const a = calAge(h.createdAt);
      return {
        type: "Hotspot", id: h._id, name: "Hotspot",
        detail: h.reportCount + " reports, " + h.priority,
        lat: h.location.coordinates[1], lng: h.location.coordinates[0],
        score: Math.min(h.reportCount * 20, 100) + a.boost,
        ageText: a.ageText, ageLevel: a.ageLevel, ageHours: a.ageHours
      };
    })
  ];

  const route = [];
  let current = req.query.lat && req.query.lng
    ? { lat: parseFloat(req.query.lat), lng: parseFloat(req.query.lng) }
    : null;
  let totalKm = 0;

  while (stops.length) {
    let best = 0, bestVal = -Infinity;
    stops.forEach((s, i) => {
      const d = current ? km(current, s) : 0;
      const val = s.score - d * 5; // each km costs 5 points
      if (val > bestVal) { bestVal = val; best = i; }
    });
    const next = stops.splice(best, 1)[0];
    if (current) totalKm += km(current, next);
    route.push({ order: route.length + 1, ...next });
    current = { lat: next.lat, lng: next.lng };
  }

  res.json({ totalKm: Math.round(totalKm * 100) / 100, stops: route });
});

module.exports = router;