// script.js — shared by all pages

// Put current year in footer
document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // If on booking page, initialize booking features:
  if (document.getElementById("bookingForm")) {
    initBookingPage();
    preselectRoomFromQuery();
  }
});

function initBookingPage() {
  const form = document.getElementById("bookingForm");
  const bookingsList = document.getElementById("bookingsList");
  const clearBtn = document.getElementById("clearStorage");

  renderBookings();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const booking = readForm();
    if (!validateBooking(booking)) return alert("Please fill all fields and ensure check-out is after check-in.");

    saveBooking(booking);
    form.reset();
    renderBookings();
    alert("Booking saved locally. (This demo uses localStorage only.)");
  });

  clearBtn.addEventListener("click", () => {
    if (!confirm("Clear all bookings stored locally?")) return;
    localStorage.removeItem("hotel_bookings");
    renderBookings();
  });

  function readForm() {
    return {
      id: "bkg_" + Date.now(),
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      room: document.getElementById("roomType").value,
      checkin: document.getElementById("checkin").value,
      checkout: document.getElementById("checkout").value,
      created: new Date().toISOString()
    };
  }

  function validateBooking(b) {
    if (!b.name || !b.email || !b.phone || !b.room || !b.checkin || !b.checkout) return false;
    const ci = new Date(b.checkin);
    const co = new Date(b.checkout);
    return co > ci;
  }

  function saveBooking(b) {
    const arr = JSON.parse(localStorage.getItem("hotel_bookings") || "[]");
    arr.push(b);
    localStorage.setItem("hotel_bookings", JSON.stringify(arr));
  }

  function renderBookings() {
    const arr = JSON.parse(localStorage.getItem("hotel_bookings") || "[]");
    bookingsList.innerHTML = "";
    if (arr.length === 0) {
      bookingsList.innerHTML = "<p>No bookings yet. Make one with the form.</p>";
      return;
    }
    arr.slice().reverse().forEach(b => { // show newest first
      const d = document.createElement("div");
      d.className = "booking-item";
      d.innerHTML = `
        <strong>${escapeHtml(b.name)}</strong> — ${escapeHtml(b.room)}<br/>
        ${escapeHtml(b.checkin)} → ${escapeHtml(b.checkout)}<br/>
        ${escapeHtml(b.email)} • ${escapeHtml(b.phone)}<br/>
        <small>Booked: ${new Date(b.created).toLocaleString()}</small>
        <div style="margin-top:6px"><button data-id="${b.id}" class="btn-outline cancel-btn">Cancel</button></div>
      `;
      bookingsList.appendChild(d);
    });

    // attach cancel handlers
    document.querySelectorAll(".cancel-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        if (!confirm("Cancel this booking?")) return;
        let arr = JSON.parse(localStorage.getItem("hotel_bookings") || "[]");
        arr = arr.filter(x => x.id !== id);
        localStorage.setItem("hotel_bookings", JSON.stringify(arr));
        renderBookings();
      });
    });
  }
}

// Simple helper to put room from ?room= query into the select
function preselectRoomFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const room = params.get("room");
  if (room) {
    const sel = document.getElementById("roomType");
    if (sel) {
      for (let i=0;i<sel.options.length;i++) {
        if (sel.options[i].value.toLowerCase() === room.toLowerCase()) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
  }
}

// small escape to avoid HTML injection in demo (local-only)
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
