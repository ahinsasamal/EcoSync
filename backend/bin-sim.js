require("dotenv").config();
const [binId, lat, lng, mode] = process.argv.slice(2);
if (!binId || !lat || !lng || !mode) {
  console.log("Usage: node bin-sim.js BIN-01 20.2961 85.8245 <level 0-100 | fill>");
  process.exit(1);
}
const url = "http://localhost:" + (process.env.PORT || 5000) + "/api/bins/update";
const send = async level => {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-device-key": process.env.DEVICE_KEY || "" },
    body: JSON.stringify({ binId, fillLevel: Number(level), lat: Number(lat), lng: Number(lng) })
  });
  const d = await r.json();
  console.log(r.status, binId, level + "%", d.status || d.message);
};
(async () => {
  if (mode === "fill") {
    for (let l = 10; l <= 100; l += 10) {
      await send(l);
      await new Promise(x => setTimeout(x, 3000));
    }
  } else {
    await send(mode);
  }
})().catch(e => { console.error(e.message); process.exit(1); });