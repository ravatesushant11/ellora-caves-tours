import { createHmac, pbkdf2Sync, randomUUID, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";

const PORT = Number(process.env.PORT || 4173);
const ROOT = process.cwd();
const DATA_DIR = join(ROOT, "data");
const DB_PATH = join(DATA_DIR, "ellora.sqlite");
const REVIEW_UPLOAD_DIR = join(ROOT, "uploads", "reviews");
const ADMIN_SECRET = process.env.ADMIN_SECRET || "change-this-secret-before-deploy";
const TIME_SLOTS = ["08:00-10:00", "10:00-12:00", "12:00-14:00", "14:00-16:00", "16:00-18:00"];
const GUIDES = [
  {
    id: "sahdev-ravate",
    name: "Sahdev Ravate",
    specialization: "Certified Local Guide",
    experience: "5+ Years Experience",
    photo: "/assets/guide-sahdev.jpg",
    passwordSalt: "sahdev-ravate-salt-v1",
    passwordHash: "0f6c66750e8167e70bf81f15c9387489d9cf7895b4767f7539fe84f5c063232c"
  },
  {
    id: "rahul-patil",
    name: "Rahul Patil",
    specialization: "Archaeology & Heritage Guide",
    experience: "5+ Years Experience",
    photo: "/assets/guides-triptych.png",
    passwordSalt: "rahul-patil-salt-v1",
    passwordHash: "9d62ed31eaa49121cff741059a6f3b01829192660c7a2645d461522c35dade32"
  }
];

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR);
if (!existsSync(REVIEW_UPLOAD_DIR)) mkdirSync(REVIEW_UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
  CREATE TABLE IF NOT EXISTS guides (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    specialization TEXT NOT NULL,
    experience TEXT NOT NULL,
    photo TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS tours (
    id TEXT PRIMARY KEY,
    guide_id TEXT NOT NULL DEFAULT 'sahdev-ravate',
    name TEXT NOT NULL,
    duration TEXT NOT NULL,
    people_range TEXT NOT NULL,
    price INTEGER NOT NULL,
    badge TEXT NOT NULL,
    rating TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    guide_id TEXT NOT NULL DEFAULT 'sahdev-ravate',
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT NOT NULL,
    tour_id TEXT NOT NULL,
    tour_name TEXT NOT NULL,
    travel_date TEXT NOT NULL,
    people INTEGER NOT NULL,
    addon TEXT,
    amount INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS newsletter (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    guide_id TEXT NOT NULL DEFAULT 'sahdev-ravate',
    name TEXT NOT NULL,
    rating INTEGER NOT NULL,
    message TEXT NOT NULL,
    image_path TEXT,
    created_at TEXT NOT NULL
  );
`);

const upsertGuide = db.prepare(`
  INSERT INTO guides (id, name, specialization, experience, photo, password_salt, password_hash, active)
  VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  ON CONFLICT(id) DO UPDATE SET
    name = excluded.name,
    specialization = excluded.specialization,
    experience = excluded.experience,
    photo = excluded.photo,
    password_salt = excluded.password_salt,
    password_hash = excluded.password_hash,
    active = 1
`);
GUIDES.forEach((guide) => upsertGuide.run(
  guide.id,
  guide.name,
  guide.specialization,
  guide.experience,
  guide.photo,
  guide.passwordSalt,
  guide.passwordHash
));

const tourColumns = db.prepare("PRAGMA table_info(tours)").all().map((column) => column.name);
if (!tourColumns.includes("guide_id")) {
  db.exec("ALTER TABLE tours ADD COLUMN guide_id TEXT DEFAULT 'sahdev-ravate'");
}
const bookingColumns = db.prepare("PRAGMA table_info(bookings)").all().map((column) => column.name);
if (!bookingColumns.includes("guide_id")) {
  db.exec("ALTER TABLE bookings ADD COLUMN guide_id TEXT DEFAULT 'sahdev-ravate'");
}
if (!bookingColumns.includes("time_slot")) {
  db.exec("ALTER TABLE bookings ADD COLUMN time_slot TEXT DEFAULT ''");
}
const reviewColumns = db.prepare("PRAGMA table_info(reviews)").all().map((column) => column.name);
if (!reviewColumns.includes("guide_id")) {
  db.exec("ALTER TABLE reviews ADD COLUMN guide_id TEXT DEFAULT 'sahdev-ravate'");
}
if (!reviewColumns.includes("image_path")) {
  db.exec("ALTER TABLE reviews ADD COLUMN image_path TEXT");
}

const tourCount = db.prepare("SELECT COUNT(*) AS count FROM tours").get().count;
if (tourCount === 0) {
  const insertTour = db.prepare("INSERT INTO tours (id, guide_id, name, duration, people_range, price, badge, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
  [
    ["heritage", "sahdev-ravate", "Ellora Caves Heritage Tour", "3 - 4 Hours", "1 - 10 People", 1499, "Most Popular", "4.9 (320)"],
    ["aurangabad", "sahdev-ravate", "Ellora + Aurangabad City Tour", "6 - 8 Hours", "1 - 10 People", 2299, "Best Value", "4.8 (180)"],
    ["sunrise", "sahdev-ravate", "Ellora Caves Sunrise Tour", "2 - 3 Hours", "1 - 8 People", 1199, "Cultural", "4.9 (95)"],
    ["family", "sahdev-ravate", "Ellora Caves Family Tour", "4 - 5 Hours", "1 - 12 People", 1799, "Family Pick", "4.9 (240)"]
  ].forEach((tour) => insertTour.run(...tour));
}
const rahulTourCount = db.prepare("SELECT COUNT(*) AS count FROM tours WHERE guide_id = ? AND active = 1").get("rahul-patil").count;
if (rahulTourCount === 0) {
  const insertRahulTour = db.prepare("INSERT OR IGNORE INTO tours (id, guide_id, name, duration, people_range, price, badge, rating, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)");
  [
    ["rahul-heritage", "rahul-patil", "Rahul Heritage Walk", "3 - 4 Hours", "1 - 8 People", 1399, "Heritage", "4.8 (90)"],
    ["rahul-sunrise", "rahul-patil", "Rahul Sunrise Caves Tour", "2 - 3 Hours", "1 - 8 People", 1199, "Sunrise", "4.8 (75)"]
  ].forEach((tour) => insertRahulTour.run(...tour));
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json; charset=utf-8"
};

function json(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 7_000_000) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function now() {
  return new Date().toISOString();
}

function makeToken() {
  return makeGuideToken("sahdev-ravate");
}

function makeGuideToken(guideId) {
  const expires = Date.now() + 1000 * 60 * 60 * 8;
  const payload = `guide.${guideId}.${expires}`;
  const sig = createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function getSession(token = "") {
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [kind, guideId, expires, sig] = parts;
  if (kind !== "guide" || Number(expires) < Date.now()) return null;
  const expected = createHmac("sha256", ADMIN_SECRET).update(`${kind}.${guideId}.${expires}`).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const guide = db.prepare("SELECT id, name, specialization, experience, photo FROM guides WHERE id = ? AND active = 1").get(guideId);
  return guide ? { guideId, guide } : null;
}

function isValidToken(token = "") {
  return Boolean(getSession(token));
}

function getCookie(req, name) {
  const cookies = req.headers.cookie || "";
  return cookies.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${name}=`))?.split("=")[1];
}

function requireAdmin(req, res) {
  if (isValidToken(getCookie(req, "ellora_admin"))) return true;
  json(res, 401, { error: "Admin login required" });
  return false;
}

function requireGuide(req, res) {
  const session = getSession(getCookie(req, "ellora_admin"));
  if (session) return session;
  json(res, 401, { error: "Guide login required" });
  return null;
}

function verifyPassword(password, guide) {
  const hash = pbkdf2Sync(String(password || ""), guide.password_salt, 120000, 32, "sha256").toString("hex");
  const a = Buffer.from(hash);
  const b = Buffer.from(guide.password_hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

function getTour(id, guideId = "") {
  if (guideId) {
    return db.prepare("SELECT * FROM tours WHERE id = ? AND guide_id = ? AND active = 1").get(id, guideId);
  }
  return db.prepare("SELECT * FROM tours WHERE id = ? AND active = 1").get(id);
}

function slugifyTour(name) {
  const base = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
  return base || randomUUID().slice(0, 8);
}

function parsePositiveInt(value, fallback = 1) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function todayString() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function isTuesday(dateString) {
  return new Date(`${dateString}T00:00:00`).getDay() === 2;
}

function validateBookingDateSlot(travelDate, timeSlot) {
  if (!travelDate || travelDate < todayString()) return "Past dates cannot be booked";
  if (isTuesday(travelDate)) return "Tuesday bookings are closed";
  if (!TIME_SLOTS.includes(timeSlot)) return "Valid time slot is required";
  return "";
}

function isSlotBooked(travelDate, timeSlot, ignoreBookingId = "") {
  return db.prepare(`
    SELECT COUNT(*) AS count FROM bookings
    WHERE travel_date = ? AND time_slot = ? AND status != 'cancelled' AND id != ?
  `).get(travelDate, timeSlot, ignoreBookingId).count > 0;
}

function isSlotBookedForGuide(guideId, travelDate, timeSlot, ignoreBookingId = "") {
  return db.prepare(`
    SELECT COUNT(*) AS count FROM bookings
    WHERE guide_id = ? AND travel_date = ? AND time_slot = ? AND status != 'cancelled' AND id != ?
  `).get(guideId, travelDate, timeSlot, ignoreBookingId).count > 0;
}

function saveReviewImage(imageData, reviewId) {
  if (!imageData) return "";
  const match = String(imageData).match(/^data:(image\/(?:png|jpeg|webp));base64,(.+)$/);
  if (!match) throw new Error("Only PNG, JPG, or WEBP review images are allowed");
  const extension = match[1] === "image/png" ? "png" : match[1] === "image/webp" ? "webp" : "jpg";
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > 4_000_000) throw new Error("Review image must be under 4 MB");
  const relativePath = `/uploads/reviews/${reviewId}.${extension}`;
  writeFileSync(join(REVIEW_UPLOAD_DIR, `${reviewId}.${extension}`), bytes);
  return relativePath;
}

function serveStatic(req, res) {
  const requestPath = new URL(req.url, `http://${req.headers.host}`).pathname;
  const cleanPath = requestPath === "/" ? "/index.html" : decodeURIComponent(requestPath);
  const filePath = normalize(join(ROOT, cleanPath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    const data = readFileSync(filePath);
    res.writeHead(200, { "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

async function handleApi(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/tours") {
    const guideId = url.searchParams.get("guideId") || "";
    const tours = guideId
      ? db.prepare("SELECT * FROM tours WHERE guide_id = ? AND active = 1 ORDER BY price").all(guideId)
      : db.prepare("SELECT * FROM tours WHERE active = 1 ORDER BY price").all();
    return json(res, 200, { tours });
  }

  if (req.method === "GET" && url.pathname === "/api/guides") {
    const guides = db.prepare("SELECT id, name, specialization, experience, photo FROM guides WHERE active = 1 ORDER BY name").all();
    return json(res, 200, { guides });
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/tours/")) {
    const id = url.pathname.split("/").pop();
    const tour = db.prepare("SELECT * FROM tours WHERE id = ? AND active = 1").get(id);
    if (!tour) return json(res, 404, { error: "Tour not found" });
    return json(res, 200, { tour });
  }

  if (req.method === "GET" && url.pathname === "/api/availability") {
    const date = url.searchParams.get("date") || "";
    const guideId = url.searchParams.get("guideId") || "";
    if (!date || date < todayString() || isTuesday(date)) {
      return json(res, 200, { bookedSlots: TIME_SLOTS, availableSlots: [] });
    }
    const bookedSlots = guideId
      ? db.prepare("SELECT time_slot FROM bookings WHERE guide_id = ? AND travel_date = ? AND status != 'cancelled'").all(guideId, date).map((row) => row.time_slot).filter(Boolean)
      : db.prepare("SELECT time_slot FROM bookings WHERE travel_date = ? AND status != 'cancelled'").all(date).map((row) => row.time_slot).filter(Boolean);
    return json(res, 200, {
      bookedSlots,
      availableSlots: TIME_SLOTS.filter((slot) => !bookedSlots.includes(slot))
    });
  }

  if (req.method === "POST" && url.pathname === "/api/bookings") {
    const body = await readBody(req);
    const guideId = String(body.guideId || "").trim();
    const guide = db.prepare("SELECT id, name FROM guides WHERE id = ? AND active = 1").get(guideId);
    const tour = getTour(body.tourId, guideId);
    const people = parsePositiveInt(body.people, 1);
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const travelDate = String(body.date || body.travelDate || "").trim();
    const timeSlot = String(body.timeSlot || body.time_slot || "").trim();
    const addon = String(body.addon || "").trim();

    if (!guide || !tour || !name || !phone || !travelDate) {
      return json(res, 400, { error: "Guide, name, phone, date, and tour are required" });
    }
    const validationError = validateBookingDateSlot(travelDate, timeSlot);
    if (validationError) return json(res, 400, { error: validationError });
    if (isSlotBookedForGuide(guideId, travelDate, timeSlot)) return json(res, 409, { error: "This time slot is already booked" });

    const addonAmount = addon ? 499 : 0;
    const amount = tour.price + addonAmount;
    const id = randomUUID();
    const timestamp = now();
    db.prepare(`
      INSERT INTO bookings (id, guide_id, name, email, phone, tour_id, tour_name, travel_date, time_slot, people, addon, amount, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, guideId, name, email, phone, tour.id, tour.name, travelDate, timeSlot, people, addon, amount, timestamp, timestamp);

    return json(res, 201, {
      bookingId: id,
      amount,
      status: "new"
    });
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/bookings/")) {
    const id = url.pathname.split("/").pop();
    const booking = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
    if (!booking) return json(res, 404, { error: "Booking not found" });
    return json(res, 200, { booking });
  }

  if (req.method === "POST" && url.pathname === "/api/newsletter") {
    const body = await readBody(req);
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) return json(res, 400, { error: "Valid email required" });
    try {
      db.prepare("INSERT INTO newsletter (id, email, created_at) VALUES (?, ?, ?)").run(randomUUID(), email, now());
    } catch {
      return json(res, 200, { ok: true, message: "Already subscribed" });
    }
    return json(res, 201, { ok: true });
  }

  if (req.method === "GET" && url.pathname === "/api/reviews") {
    const guideId = url.searchParams.get("guideId") || "";
    const reviews = guideId
      ? db.prepare("SELECT * FROM reviews WHERE guide_id = ? ORDER BY created_at DESC LIMIT 12").all(guideId)
      : db.prepare("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 12").all();
    return json(res, 200, { reviews });
  }

  if (req.method === "POST" && url.pathname === "/api/reviews") {
    const body = await readBody(req);
    const guideId = String(body.guideId || "").trim();
    const guide = db.prepare("SELECT id FROM guides WHERE id = ? AND active = 1").get(guideId);
    const name = String(body.name || "").trim();
    const message = String(body.message || "").trim();
    const rating = Math.max(1, Math.min(5, parsePositiveInt(body.rating, 5)));
    if (!guide || !name || !message) return json(res, 400, { error: "Guide, name, and review are required" });
    const id = randomUUID();
    const imagePath = saveReviewImage(body.imageData, id);
    db.prepare("INSERT INTO reviews (id, guide_id, name, rating, message, image_path, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(id, guideId, name, rating, message, imagePath, now());
    return json(res, 201, { ok: true });
  }

  if (req.method === "POST" && url.pathname === "/api/admin/login") {
    const body = await readBody(req);
    const guide = db.prepare("SELECT * FROM guides WHERE id = ? AND active = 1").get(String(body.guideId || ""));
    if (!guide || !verifyPassword(body.password, guide)) {
      return json(res, 401, { error: "Invalid password" });
    }
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Set-Cookie": `ellora_admin=${makeGuideToken(guide.id)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800`
    });
    return res.end(JSON.stringify({ ok: true, guide: { id: guide.id, name: guide.name, specialization: guide.specialization, experience: guide.experience, photo: guide.photo } }));
  }

  if (req.method === "POST" && url.pathname === "/api/admin/logout") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Set-Cookie": "ellora_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
    });
    return res.end(JSON.stringify({ ok: true }));
  }

  if (req.method === "GET" && url.pathname === "/api/admin/me") {
    const session = requireGuide(req, res);
    if (!session) return;
    return json(res, 200, { guide: session.guide });
  }

  if (url.pathname.startsWith("/api/admin/")) {
    const session = requireGuide(req, res);
    if (!session) return;
    const guideId = session.guideId;

    if (req.method === "GET" && url.pathname === "/api/admin/summary") {
      const summary = db.prepare(`
        SELECT
          COUNT(*) AS bookings,
          SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS pending,
          COALESCE(SUM(amount), 0) AS revenue
        FROM bookings
        WHERE guide_id = ?
      `).get(guideId);
      const reviews = db.prepare("SELECT COUNT(*) AS count FROM reviews WHERE guide_id = ?").get(guideId).count;
      const tours = db.prepare("SELECT COUNT(*) AS count FROM tours WHERE guide_id = ? AND active = 1").get(guideId).count;
      summary.reviews = reviews;
      summary.tours = tours;
      return json(res, 200, { summary });
    }

    if (req.method === "GET" && url.pathname === "/api/admin/bookings") {
      const bookings = db.prepare("SELECT * FROM bookings WHERE guide_id = ? ORDER BY created_at DESC").all(guideId);
      return json(res, 200, { bookings });
    }

    if (req.method === "GET" && url.pathname === "/api/admin/tours") {
      const tours = db.prepare("SELECT * FROM tours WHERE guide_id = ? AND active = 1 ORDER BY price").all(guideId);
      return json(res, 200, { tours });
    }

    if (req.method === "GET" && url.pathname === "/api/admin/reviews") {
      const reviews = db.prepare("SELECT * FROM reviews WHERE guide_id = ? ORDER BY created_at DESC").all(guideId);
      return json(res, 200, { reviews });
    }

    if (req.method === "POST" && url.pathname === "/api/admin/tours") {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const duration = String(body.duration || "").trim();
      const peopleRange = String(body.peopleRange || body.people_range || "").trim();
      const price = parsePositiveInt(body.price, 0);
      const badge = String(body.badge || "").trim();
      const rating = String(body.rating || "").trim();
      if (!name || !duration || !peopleRange || !price || !badge || !rating) {
        return json(res, 400, { error: "All tour fields are required" });
      }
      let id = slugifyTour(name);
      const exists = db.prepare("SELECT id FROM tours WHERE id = ?").get(id);
      if (exists) id = `${id}-${randomUUID().slice(0, 4)}`;
      db.prepare("INSERT INTO tours (id, guide_id, name, duration, people_range, price, badge, rating, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)")
        .run(id, guideId, name, duration, peopleRange, price, badge, rating);
      return json(res, 201, { tourId: id });
    }

    if (req.method === "PATCH" && url.pathname.startsWith("/api/admin/tours/")) {
      const id = url.pathname.split("/").pop();
      const existing = db.prepare("SELECT * FROM tours WHERE id = ? AND guide_id = ?").get(id, guideId);
      if (!existing) return json(res, 404, { error: "Tour not found" });
      const body = await readBody(req);
      const name = String(body.name || existing.name).trim();
      const duration = String(body.duration || existing.duration).trim();
      const peopleRange = String(body.peopleRange || body.people_range || existing.people_range).trim();
      const price = parsePositiveInt(body.price || existing.price, existing.price);
      const badge = String(body.badge || existing.badge).trim();
      const rating = String(body.rating || existing.rating).trim();
      db.prepare("UPDATE tours SET name = ?, duration = ?, people_range = ?, price = ?, badge = ?, rating = ? WHERE id = ? AND guide_id = ?")
        .run(name, duration, peopleRange, price, badge, rating, id, guideId);
      return json(res, 200, { ok: true });
    }

    if (req.method === "DELETE" && url.pathname.startsWith("/api/admin/tours/")) {
      const id = url.pathname.split("/").pop();
      const used = db.prepare("SELECT COUNT(*) AS count FROM bookings WHERE tour_id = ? AND guide_id = ?").get(id, guideId).count;
      if (used > 0) {
        db.prepare("UPDATE tours SET active = 0 WHERE id = ? AND guide_id = ?").run(id, guideId);
      } else {
        db.prepare("DELETE FROM tours WHERE id = ? AND guide_id = ?").run(id, guideId);
      }
      return json(res, 200, { ok: true });
    }

    if (req.method === "POST" && url.pathname === "/api/admin/bookings") {
      const body = await readBody(req);
      const tour = getTour(body.tourId, guideId);
      const allowed = new Set(["new", "confirmed", "completed", "cancelled"]);
      const status = allowed.has(String(body.status || "")) ? String(body.status) : "new";
      const people = parsePositiveInt(body.people, 1);
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").trim();
      const email = String(body.email || "").trim();
      const travelDate = String(body.date || body.travelDate || "").trim();
      const timeSlot = String(body.timeSlot || body.time_slot || "").trim();
      const addon = String(body.addon || "").trim();
      if (!tour || !name || !phone || !travelDate) {
        return json(res, 400, { error: "Name, phone, date, and tour are required" });
      }
      const validationError = validateBookingDateSlot(travelDate, timeSlot);
      if (validationError) return json(res, 400, { error: validationError });
      if (isSlotBookedForGuide(guideId, travelDate, timeSlot)) return json(res, 409, { error: "This time slot is already booked" });
      const id = randomUUID();
      const timestamp = now();
      const amount = tour.price + (addon ? 499 : 0);
      db.prepare(`
        INSERT INTO bookings (id, guide_id, name, email, phone, tour_id, tour_name, travel_date, time_slot, people, addon, amount, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, guideId, name, email, phone, tour.id, tour.name, travelDate, timeSlot, people, addon, amount, status, timestamp, timestamp);
      return json(res, 201, { bookingId: id, amount, status });
    }

    if (req.method === "PATCH" && url.pathname.startsWith("/api/admin/bookings/")) {
      const id = url.pathname.split("/").pop();
      const body = await readBody(req);
      const allowed = new Set(["new", "confirmed", "completed", "cancelled"]);
      const status = String(body.status || "");
      const existing = db.prepare("SELECT * FROM bookings WHERE id = ? AND guide_id = ?").get(id, guideId);
      if (!existing) return json(res, 404, { error: "Booking not found" });
      if (status && !allowed.has(status)) return json(res, 400, { error: "Invalid status" });
      const tour = body.tourId ? getTour(body.tourId, guideId) : getTour(existing.tour_id, guideId);
      if (!tour) return json(res, 400, { error: "Invalid tour" });
      const name = String(body.name || existing.name).trim();
      const email = String(body.email ?? existing.email ?? "").trim();
      const phone = String(body.phone || existing.phone).trim();
      const travelDate = String(body.travelDate || body.date || existing.travel_date).trim();
      const timeSlot = String(body.timeSlot || body.time_slot || existing.time_slot || "").trim();
      const people = parsePositiveInt(body.people || existing.people, 1);
      const addon = String(body.addon ?? existing.addon ?? "").trim();
      const validationError = validateBookingDateSlot(travelDate, timeSlot);
      if (validationError) return json(res, 400, { error: validationError });
      if (isSlotBookedForGuide(guideId, travelDate, timeSlot, id)) return json(res, 409, { error: "This time slot is already booked" });
      const amount = tour.price + (addon ? 499 : 0);
      db.prepare(`
        UPDATE bookings
        SET name = ?, email = ?, phone = ?, tour_id = ?, tour_name = ?, travel_date = ?, time_slot = ?, people = ?, addon = ?, amount = ?, status = ?, updated_at = ?
        WHERE id = ? AND guide_id = ?
      `).run(name, email, phone, tour.id, tour.name, travelDate, timeSlot, people, addon, amount, status || existing.status, now(), id, guideId);
      return json(res, 200, { ok: true });
    }

    if (req.method === "DELETE" && url.pathname.startsWith("/api/admin/bookings/")) {
      const id = url.pathname.split("/").pop();
      const result = db.prepare("DELETE FROM bookings WHERE id = ? AND guide_id = ?").run(id, guideId);
      if (result.changes === 0) return json(res, 404, { error: "Booking not found" });
      return json(res, 200, { ok: true });
    }

    if (req.method === "DELETE" && url.pathname.startsWith("/api/admin/reviews/")) {
      const id = url.pathname.split("/").pop();
      const result = db.prepare("DELETE FROM reviews WHERE id = ? AND guide_id = ?").run(id, guideId);
      if (result.changes === 0) return json(res, 404, { error: "Review not found" });
      return json(res, 200, { ok: true });
    }
  }

  return json(res, 404, { error: "API route not found" });
}

const server = createServer(async (req, res) => {
  try {
    if (new URL(req.url, `http://${req.headers.host}`).pathname.startsWith("/api/")) {
      await handleApi(req, res);
    } else {
      serveStatic(req, res);
    }
  } catch (error) {
    json(res, 500, { error: error.message || "Server error" });
  }
});

server.listen(PORT, () => {
  console.log(`Ellora booking server running at http://127.0.0.1:${PORT}`);
});
