require("dotenv").config();
const mongoose = require("mongoose");
const API = "http://localhost:" + (process.env.PORT || 5000) + "/api";
let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log("PASS  " + name); }
  else { fail++; console.log("FAIL  " + name + (extra ? "   -> " + extra : "")); }
};
const call = async (method, path, token, body, form) => {
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  let payload;
  if (form) payload = form;
  else if (body) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  try {
    const r = await fetch(API + path, { method, headers, body: payload });
    let data = null;
    try { data = await r.json(); } catch (e) {}
    return { status: r.status, data };
  } catch (e) { return { status: 0, data: { message: e.message } }; }
};
const login = async (email, password) => {
  const r = await call("POST", "/auth/login", null, { email, password });
  return r.data && r.data.token;
};
const stamp = Date.now();
const lat = 20.30 + Math.random() * 0.02, lng = 85.80 + Math.random() * 0.02;
const email = "autotest" + stamp + "@mail.com";
const hotspotIds = [];

const cleanup = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const m = n => require("./models/" + n);
    await m("Complaint").deleteMany({ description: "AUTO-TEST" });
    if (hotspotIds.length) await m("Hotspot").deleteMany({ _id: { $in: hotspotIds } });
    await m("Issue").deleteMany({ title: /^AUTO-TEST/ });
    await m("Program").deleteMany({ title: /^AUTO-TEST/ });
    await m("Bin").deleteMany({ binId: "AUTO-TEST-BIN" });
    await m("User").deleteMany({ email });
    console.log("\nTest data removed.");
  } catch (e) { console.log("\nCleanup problem: " + e.message); }
  console.log("RESULT: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
};

(async () => {
  const up = await call("GET", "/bins");
  ok("Server reachable", up.status === 200, "status " + up.status);
  if (up.status !== 200) { console.log("Start the backend first."); process.exit(1); }

  const admin = await login("test@mail.com", "123456");
  const worker = await login("worker@mail.com", "123456");
  ok("Admin login", !!admin);
  ok("Worker login", !!worker);
  const reg = await call("POST", "/auth/register", null, { name: "Auto Test", email, password: "123456", role: "citizen" });
  const citizen = await login(email, "123456");
  ok("Citizen register and login", !!citizen, "register status " + reg.status + " " + ((reg.data && reg.data.message) || ""));
  if (!admin || !worker || !citizen) { console.log("Cannot continue without all three logins."); return cleanup(); }

  // Reports and hotspots
  const report = () => {
    const fd = new FormData();
    fd.append("category", "garbage"); fd.append("description", "AUTO-TEST");
    fd.append("lat", String(lat)); fd.append("lng", String(lng));
    return call("POST", "/complaints", citizen, null, fd);
  };
  const r1 = await report();
  ok("Citizen report accepted", r1.status === 201, "status " + r1.status);
  const h1 = r1.data && r1.data.hotspot;
  if (h1) hotspotIds.push(h1._id);
  ok("First report: 1 report, priority Low", h1 && h1.reportCount === 1 && h1.priority === "Low");
  const r2 = await report();
  const r3 = await report();
  const h3 = r3.data && r3.data.hotspot;
  ok("Reports on the same spot merge into one hotspot", h1 && h3 && h1._id === h3._id && h3.reportCount === 3);
  ok("3 reports give priority Medium", h3 && h3.priority === "Medium");
  const hs = await call("GET", "/complaints/hotspots", admin);
  ok("Admin sees the hotspot", Array.isArray(hs.data) && h1 && hs.data.some(h => h._id === h1._id));

  // Route and age
  const rt = await call("GET", "/route", admin);
  const stops = (rt.data && rt.data.stops) || [];
  const mine = h1 && stops.find(s => String(s.id) === String(h1._id));
  ok("Hotspot appears in the collection route", !!mine);
  ok("Route gives an age level (new hotspot is Fresh)", mine && mine.ageLevel === "Fresh", mine ? "got " + mine.ageLevel : "");
  ok("Route has a total distance", rt.data && typeof rt.data.totalKm === "number");

  // Bins
  const key = process.env.DEVICE_KEY;
  const send = async (k, level) => {
    const r = await fetch(API + "/bins/update", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json" }, k ? { "x-device-key": k } : {}),
      body: JSON.stringify({ binId: "AUTO-TEST-BIN", fillLevel: level, lat, lng })
    });
    let d = null;
    try { d = await r.json(); } catch (e) {}
    return { status: r.status, data: d };
  };
  ok("Bin update is refused without the device key", (await send(null, 50)).status === 401);
  const b90 = await send(key, 90);
  ok("Bin update works with the key (90 percent = Full)", b90.status === 200 && b90.data.status === "Full", "status " + b90.status);
  const rt2 = await call("GET", "/route", admin);
  ok("A bin at 90 percent joins the route", ((rt2.data && rt2.data.stops) || []).some(s => s.name === "AUTO-TEST-BIN"));
  await send(key, 40);
  const rt3 = await call("GET", "/route", admin);
  ok("A bin at 40 percent is not in the route", !((rt3.data && rt3.data.stops) || []).some(s => s.name === "AUTO-TEST-BIN"));

  // Role protection
  ok("No login is refused (route)", (await call("GET", "/route", null)).status === 401);
  ok("Citizen cannot open the admin request list", (await call("GET", "/issues", citizen)).status === 403);
  ok("Worker cannot create awareness programs", (await call("POST", "/awareness", worker, { title: "x", audience: "children", date: "2026-11-03" })).status === 403);

  // Requests flow
  const fd = new FormData();
  fd.append("category", "drain"); fd.append("kind", "blocked drain"); fd.append("title", "AUTO-TEST drain");
  fd.append("lat", String(lat)); fd.append("lng", String(lng));
  const iss = await call("POST", "/issues", citizen, null, fd);
  const id = iss.data && iss.data._id;
  ok("Citizen sends a drain request (Pending)", iss.status === 201 && iss.data.status === "Pending", "status " + iss.status);
  const list = await call("GET", "/issues", admin);
  ok("Admin sees the request", list.status === 200 && list.data.items.some(i => i._id === id));
  const ws = await call("GET", "/issues/workers", admin);
  const w = ws.data && ws.data.find && ws.data.find(x => x.email === "worker@mail.com");
  ok("Admin can list workers", !!w);
  const asg = id && w ? await call("PATCH", "/issues/" + id + "/assign", admin, { worker: w._id }) : { status: 0 };
  ok("Admin sanctions and assigns (Assigned)", asg.status === 200 && asg.data.status === "Assigned");
  const jobs = await call("GET", "/issues/assigned", worker);
  ok("Worker sees the job", jobs.status === 200 && jobs.data.some(j => j._id === id));
  const dn = id ? await call("PATCH", "/issues/" + id + "/done", worker, { note: "auto test" }) : { status: 0 };
  ok("Worker marks it Done", dn.status === 200 && dn.data.status === "Done");
  const my = await call("GET", "/issues/my", citizen);
  const mine2 = my.data && my.data.find && my.data.find(i => i._id === id);
  ok("Citizen sees Done with the worker name", mine2 && mine2.status === "Done" && mine2.assignedTo && !!mine2.assignedTo.name);

  // Awareness
  const pg = await call("POST", "/awareness", admin, { title: "AUTO-TEST program", audience: "children", date: new Date().toISOString() });
  ok("Admin plans an awareness program", pg.status === 201, "status " + pg.status);
  if (pg.data && pg.data._id) {
    const dd = await call("PATCH", "/awareness/" + pg.data._id + "/done", admin, { attendance: 25 });
    ok("Program marked done with attendance", dd.status === 200 && dd.data.status === "Done");
    const aw = await call("GET", "/awareness", admin);
    ok("People reached includes the attendance", aw.data && aw.data.totals && aw.data.totals.attendance >= 25);
  }

  // Other pages respond
  ok("Places respond (admin)", (await call("GET", "/places", admin)).status === 200);
  ok("Checklists respond (admin)", (await call("GET", "/places/checklists", admin)).status === 200);
  ok("Worker stops respond", (await call("GET", "/tasks/my", worker)).status === 200);

  await cleanup();
})();