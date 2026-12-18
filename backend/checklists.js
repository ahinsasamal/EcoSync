const generic = [
  "Premises are clean",
  "Bins are available and emptied",
  "Waste is segregated",
  "No dumping around the area"
];
module.exports = {
  colony: ["Streets are swept", "Bins are emptied on time", "No open dumping", "Drains are clear"],
  road: ["Road and sides free of litter", "Divider is clean", "No garbage piles", "Drain inlets are clear"],
  park: ["Paths free of litter", "Bins available and emptied", "Benches and play areas clean", "No dumping at the edges"],
  station: ["Platforms are clean", "Bins are emptied", "Toilets are clean", "No litter near the tracks"],
  monument: ["Premises are clean", "Bins near the entrance", "No littering around the site", "Warning signs are visible"],
  building: generic,
  school: generic,
  theatre: generic,
  garden: ["Paths free of litter", "Bins available and emptied", "Lawns free of waste", "No dumping at the edges"],
  office: generic
};