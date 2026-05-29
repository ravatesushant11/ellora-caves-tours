const guideSelectPanel = document.querySelector("#guideSelectPanel");
const guideCards = document.querySelector("#guideCards");
const guideSelectMessage = document.querySelector("#guideSelectMessage");
const loginPanel = document.querySelector("#loginPanel");
const dashboardPanel = document.querySelector("#dashboardPanel");
const loginForm = document.querySelector("#loginForm");
const loginTitle = document.querySelector("#loginTitle");
const rows = document.querySelector("#bookingRows");
const reviewRows = document.querySelector("#reviewRows");
const bookingForm = document.querySelector("#adminBookingForm");
const bookingFormTitle = document.querySelector("#bookingFormTitle");
const adminFormMessage = document.querySelector("#adminFormMessage");
const tourForm = document.querySelector("#adminTourForm");
const tourRows = document.querySelector("#tourRows");
const tourFormTitle = document.querySelector("#tourFormTitle");
const tourFormMessage = document.querySelector("#tourFormMessage");
let activeGuide = null;
let guides = [];
let bookings = [];
let tours = [];
let reviews = [];
const TIME_SLOTS = [
  "08:00-10:00",
  "10:00-12:00",
  "12:00-14:00",
  "14:00-16:00",
  "16:00-18:00",
];

function money(value) {
  return `INR ${Number(value || 0).toLocaleString("en-IN")}`;
}

async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      "Server is not running. Start server.mjs and refresh admin.",
    );
  }
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server returned invalid response. Refresh and try again.");
  }
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function payloadFromForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function showGuideSelection(message = "") {
  guideSelectPanel.hidden = false;
  loginPanel.hidden = true;
  dashboardPanel.hidden = true;
  guideSelectMessage.textContent = message;
}

function showLogin(guide) {
  activeGuide = guide;
  loginForm.reset();
  loginForm.elements.guideId.value = guide.id;
  loginTitle.textContent = `Login as ${guide.name}`;
  guideSelectPanel.hidden = true;
  loginPanel.hidden = false;
  dashboardPanel.hidden = true;
  loginForm.querySelector("input[name='password']")?.focus();
}

function showDashboard(guide) {
  activeGuide = guide;
  document.querySelector("#activeGuideName").textContent = guide.name;
  guideSelectPanel.hidden = true;
  loginPanel.hidden = true;
  dashboardPanel.hidden = false;
}

function fillTourSelects() {
  document.querySelectorAll("select[name='tourId']").forEach((select) => {
    const current = select.value;
    select.innerHTML =
      '<option value="">Select Tour</option>' +
      tours
        .map((tour) => `<option value="${tour.id}">${tour.name}</option>`)
        .join("");
    if (tours.some((tour) => tour.id === current)) select.value = current;
  });
}

function fillTimeSlots() {
  document.querySelectorAll("select[name='timeSlot']").forEach((select) => {
    select.innerHTML =
      '<option value="">Select Time Slot</option>' +
      TIME_SLOTS.map((slot) => `<option value="${slot}">${slot}</option>`).join(
        "",
      );
  });
}

function resetBookingForm() {
  bookingForm.reset();
  bookingForm.elements.bookingId.value = "";
  bookingForm.elements.people.value = "2";
  bookingFormTitle.textContent = "Create Booking";
  adminFormMessage.textContent = "";
}

function resetTourForm() {
  tourForm.reset();
  tourForm.elements.tourId.value = "";
  tourFormTitle.textContent = "Tour Control";
  tourFormMessage.textContent = "";
}

function renderGuideCards() {
  guideCards.innerHTML = guides
    .map(
      (guide) => `
    <article class="admin-guide-card">
      <img src="${guide.photo}" alt="${guide.name}">
      <div>
        <h3>${guide.name}</h3>
        <p>${guide.specialization}</p>
        <strong>${guide.experience}</strong>
      </div>
      <button class="btn btn-gold" type="button" data-guide-login="${guide.id}">Login</button>
    </article>
  `,
    )
    .join("");
}

function renderTours() {
  tourRows.innerHTML =
    tours
      .map(
        (tour) => `
    <tr>
      <td><strong>${tour.name}</strong><small>${tour.rating}</small></td>
      <td>${tour.duration}</td>
      <td>${tour.people_range}</td>
      <td>${money(tour.price)}</td>
      <td>${tour.badge}</td>
      <td class="row-actions">
        <button type="button" data-tour-edit="${tour.id}">Edit</button>
        <button type="button" data-tour-delete="${tour.id}">Delete</button>
      </td>
    </tr>
  `,
      )
      .join("") ||
    '<tr><td colspan="6">No tours yet. Create your first tour above.</td></tr>';
}

function renderBookings() {
  rows.innerHTML =
    bookings
      .map(
        (booking) => `
    <tr>
      <td><strong>${booking.name}</strong><small>${booking.phone}</small></td>
      <td>${booking.tour_name}</td>
      <td>${booking.travel_date}<small>${booking.time_slot || ""}</small></td>
      <td>${booking.people}</td>
      <td>${money(booking.amount)}</td>
      <td>
        <select data-status="${booking.id}">
          ${["new", "confirmed", "completed", "cancelled"].map((status) => `<option value="${status}" ${status === booking.status ? "selected" : ""}>${status}</option>`).join("")}
        </select>
      </td>
      <td class="row-actions">
        <button type="button" data-edit="${booking.id}">Edit</button>
        <button type="button" data-delete="${booking.id}">Delete</button>
      </td>
    </tr>
  `,
      )
      .join("") || '<tr><td colspan="7">No bookings yet.</td></tr>';
}

function renderReviews() {
  reviewRows.innerHTML =
    reviews
      .map(
        (review) => `
    <tr>
      <td><strong>${review.name}</strong>${review.image_path ? `<small><a href="${review.image_path}" target="_blank" rel="noopener">View image</a></small>` : ""}</td>
      <td>${review.rating} stars</td>
      <td>${review.message}</td>
      <td>${new Date(review.created_at).toLocaleDateString("en-IN")}</td>
      <td class="row-actions"><button type="button" data-review-delete="${review.id}">Delete</button></td>
    </tr>
  `,
      )
      .join("") || '<tr><td colspan="5">No reviews yet.</td></tr>';
}

function editTour(id) {
  const tour = tours.find((item) => item.id === id);
  if (!tour) return;
  tourForm.elements.tourId.value = tour.id;
  tourForm.elements.name.value = tour.name;
  tourForm.elements.duration.value = tour.duration;
  tourForm.elements.peopleRange.value = tour.people_range;
  tourForm.elements.price.value = tour.price;
  tourForm.elements.badge.value = tour.badge;
  tourForm.elements.rating.value = tour.rating;
  tourFormTitle.textContent = "Update Tour";
  document
    .querySelector("#tourPanel")
    .scrollIntoView({ behavior: "smooth", block: "start" });
}

function editBooking(id) {
  const booking = bookings.find((item) => item.id === id);
  if (!booking) return;
  bookingForm.elements.bookingId.value = booking.id;
  bookingForm.elements.name.value = booking.name;
  bookingForm.elements.phone.value = booking.phone;
  bookingForm.elements.email.value = booking.email || "";
  bookingForm.elements.date.value = booking.travel_date;
  bookingForm.elements.timeSlot.value = booking.time_slot || "";
  bookingForm.elements.tourId.value = booking.tour_id;
  bookingForm.elements.people.value = booking.people;
  bookingForm.elements.addon.value = booking.addon || "";
  bookingForm.elements.status.value = booking.status;
  bookingFormTitle.textContent = "Update Booking";
  document
    .querySelector("#createPanel")
    .scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadGuides() {
  const data = await api("/api/guides");
  guides = data.guides || [];
  renderGuideCards();
}

async function loadTours() {
  const data = await api("/api/admin/tours");
  tours = data.tours || [];
  fillTourSelects();
  renderTours();
}

async function loadDashboard() {
  const [summaryData, bookingData, reviewData] = await Promise.all([
    api("/api/admin/summary"),
    api("/api/admin/bookings"),
    api("/api/admin/reviews"),
  ]);
  const summary = summaryData.summary || {};
  document.querySelector("#statBookings").textContent = summary.bookings || 0;
  document.querySelector("#statConfirmed").textContent = summary.confirmed || 0;
  document.querySelector("#statPending").textContent = summary.pending || 0;
  document.querySelector("#statRevenue").textContent = money(summary.revenue);
  document.querySelector("#statTours").textContent = summary.tours || 0;
  document.querySelector("#statReviews").textContent = summary.reviews || 0;

  bookings = bookingData.bookings || [];
  reviews = reviewData.reviews || [];
  renderBookings();
  renderReviews();
}

async function bootDashboard(guide) {
  showDashboard(guide);
  await loadTours();
  await loadDashboard();
}

guideCards?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-guide-login]");
  if (!button) return;
  const guide = guides.find((item) => item.id === button.dataset.guideLogin);
  if (guide) showLogin(guide);
});

document
  .querySelector("#backToGuides")
  ?.addEventListener("click", () => showGuideSelection());

loginForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = loginForm.parentElement.querySelector(".form-message");
  message.textContent = "Logging in...";
  try {
    const data = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify(payloadFromForm(loginForm)),
    });
    message.textContent = "";
    await bootDashboard(data.guide);
  } catch (error) {
    message.textContent = error.message;
  }
});

document.querySelector("#logoutButton")?.addEventListener("click", async () => {
  await api("/api/admin/logout", { method: "POST" });
  activeGuide = null;
  bookings = [];
  tours = [];
  reviews = [];
  showGuideSelection("Logged out successfully.");
});

bookingForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = payloadFromForm(bookingForm);
  const id = payload.bookingId;
  delete payload.bookingId;
  adminFormMessage.textContent = "Saving booking...";
  try {
    if (id) {
      await api(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      adminFormMessage.textContent = "Booking updated.";
    } else {
      await api("/api/admin/bookings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      adminFormMessage.textContent = "Booking created.";
    }
    resetBookingForm();
    await loadDashboard();
  } catch (error) {
    adminFormMessage.textContent = error.message;
  }
});

tourForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = payloadFromForm(tourForm);
  const id = payload.tourId;
  delete payload.tourId;
  tourFormMessage.textContent = "Saving tour...";
  try {
    if (id) {
      await api(`/api/admin/tours/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      tourFormMessage.textContent = "Tour updated.";
    } else {
      await api("/api/admin/tours", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      tourFormMessage.textContent = "Tour created.";
    }
    resetTourForm();
    await loadTours();
    await loadDashboard();
  } catch (error) {
    tourFormMessage.textContent = error.message;
  }
});

tourRows?.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-tour-edit]");
  const deleteButton = event.target.closest("[data-tour-delete]");
  if (editButton) editTour(editButton.dataset.tourEdit);
  if (deleteButton) {
    if (!confirm("Delete this tour from your booking dropdown?")) return;
    await api(`/api/admin/tours/${deleteButton.dataset.tourDelete}`, {
      method: "DELETE",
    });
    await loadTours();
    await loadDashboard();
  }
});

rows?.addEventListener("change", async (event) => {
  const select = event.target.closest("select[data-status]");
  if (!select) return;
  await api(`/api/admin/bookings/${select.dataset.status}`, {
    method: "PATCH",
    body: JSON.stringify({ status: select.value }),
  });
  await loadDashboard();
});

rows?.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) editBooking(editButton.dataset.edit);
  if (deleteButton) {
    if (!confirm("Delete this booking?")) return;
    await api(`/api/admin/bookings/${deleteButton.dataset.delete}`, {
      method: "DELETE",
    });
    await loadDashboard();
  }
});

reviewRows?.addEventListener("click", async (event) => {
  const deleteButton = event.target.closest("[data-review-delete]");
  if (!deleteButton) return;
  if (!confirm("Delete this review?")) return;
  await api(`/api/admin/reviews/${deleteButton.dataset.reviewDelete}`, {
    method: "DELETE",
  });
  await loadDashboard();
});

document
  .querySelector("#refreshBookings")
  ?.addEventListener("click", loadDashboard);
document
  .querySelector("#refreshReviews")
  ?.addEventListener("click", loadDashboard);
document
  .querySelector("#resetBookingForm")
  ?.addEventListener("click", resetBookingForm);
document
  .querySelector("#resetTourForm")
  ?.addEventListener("click", resetTourForm);
document.querySelectorAll(".crud-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".crud-tabs button")
      .forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document
      .querySelector(`#${button.dataset.panel}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

fillTimeSlots();
loadGuides()
  .then(() => api("/api/admin/me"))
  .then((data) => bootDashboard(data.guide))
  .catch(() => showGuideSelection());
