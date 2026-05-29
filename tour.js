const DEFAULT_TOURS = [
  { id: "heritage", name: "Ellora Caves Heritage Tour", duration: "3 - 4 Hours", people_range: "1 - 10 People", price: 1499, badge: "Most Popular", rating: "4.9 (320)" },
  { id: "aurangabad", name: "Ellora + Aurangabad City Tour", duration: "6 - 8 Hours", people_range: "1 - 10 People", price: 2299, badge: "Best Value", rating: "4.8 (180)" },
  { id: "sunrise", name: "Ellora Caves Sunrise Tour", duration: "2 - 3 Hours", people_range: "1 - 8 People", price: 1199, badge: "Cultural", rating: "4.9 (95)" },
  { id: "family", name: "Ellora Caves Family Tour", duration: "4 - 5 Hours", people_range: "2 - 12 People", price: 1799, badge: "Family Pick", rating: "4.9 (240)" }
];

function money(value) {
  return `INR ${Number(value).toLocaleString("en-IN")}`;
}

async function loadTour() {
  const id = new URLSearchParams(window.location.search).get("id") || "heritage";
  let tour = DEFAULT_TOURS.find((item) => item.id === id) || DEFAULT_TOURS[0];
  try {
    const response = await fetch(`/api/tours/${id}`);
    if (response.ok) tour = (await response.json()).tour;
  } catch {}
  document.querySelector("#tourBadge").textContent = tour.badge;
  document.querySelector("#tourTitle").textContent = tour.name;
  document.querySelector("#tourMeta").textContent = `${tour.duration} | ${tour.people_range} | ${tour.rating}`;
  document.querySelector("#tourPrice").textContent = `${money(tour.price)} / group`;
  document.querySelector("#tourBookLink").href = `/?tour=${encodeURIComponent(tour.id)}#booking`;
}

loadTour();
