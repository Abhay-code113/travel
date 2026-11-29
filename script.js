
// ==========================================
// COLLEGE EVENT MANAGEMENT & TICKETING SYSTEM
// ==========================================

// Event and attendee data (structure-like objects)

let events = JSON.parse(localStorage.getItem("campusEvents")) || [
    {
        id: 1,
        name: "Annual Tech Fest",
        date: "2026-12-15",
        venue: "Main Auditorium",
        capacity: 5,
        prices: { Regular: 100, VIP: 250, Premium: 400 }
    },
    {
        id: 2,
        name: "Cultural Night",
        date: "2026-12-20",
        venue: "University Ground",
        capacity: 4,
        prices: { Regular: 150, VIP: 300, Premium: 500 }
    },
    {
        id: 3,
        name: "Startup Summit",
        date: "2027-01-10",
        venue: "Conference Hall",
        capacity: 6,
        prices: { Regular: 200, VIP: 400, Premium: 600 }
    }
];

let bookings = JSON.parse(localStorage.getItem("campusBookings")) || [];

// Dynamic attendee array
let attendees = [];

// ==========================================
// POINTER-BASED WAITLIST QUEUE
// ==========================================

// Each node points to the next waiting attendee.

class WaitNode {
    constructor(bookingId) {
        this.bookingId = bookingId;
        this.next = null;
    }
}

class WaitQueue {
    constructor() {
        this.head = null;
        this.tail = null;
    }

    // Add attendee at the end of the queue
    enqueue(bookingId) {
        const newNode = new WaitNode(bookingId);

        if (this.tail === null) {
            this.head = this.tail = newNode;
        } else {
            this.tail.next = newNode;
            this.tail = newNode;
        }
    }

    // Remove attendee from the front
    dequeue() {
        if (this.head === null) return null;

        const removedNode = this.head;
        this.head = this.head.next;

        if (this.head === null) {
            this.tail = null;
        }

        return removedNode.bookingId;
    }

    // Remove a particular attendee from the queue
    remove(bookingId) {
        let current = this.head;
        let previous = null;

        while (current !== null) {
            if (current.bookingId === bookingId) {
                if (previous === null) {
                    this.head = current.next;
                } else {
                    previous.next = current.next;
                }

                if (this.tail === current) {
                    this.tail = previous;
                }

                current.next = null;
                return true;
            }

            previous = current;
            current = current.next;
        }

        return false;
    }

    // Return waiting list in FIFO order
    getAll() {
        const result = [];
        let current = this.head;

        while (current !== null) {
            result.push(current.bookingId);
            current = current.next;
        }

        return result;
    }

    isEmpty() {
        return this.head === null;
    }
}

// Create a separate queue for every event
let waitQueues = new Map();

function initializeQueues() {
    waitQueues.clear();

    events.forEach(event => {
        waitQueues.set(event.id, new WaitQueue());
    });

    // Restore waiting list after page refresh
    bookings
        .filter(b => b.status === "Waiting")
        .sort((a, b) => a.timestamp - b.timestamp)
        .forEach(b => {
            if (waitQueues.has(b.eventId)) {
                waitQueues.get(b.eventId).enqueue(b.id);
            }
        });
}

// ==========================================
// STORAGE FUNCTION
// ==========================================

function saveData() {
    localStorage.setItem("campusEvents", JSON.stringify(events));
    localStorage.setItem("campusBookings", JSON.stringify(bookings));
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getEvent(eventId) {
    return events.find(event => event.id === Number(eventId));
}

function getActiveBookings(eventId) {
    return bookings.filter(
        b => b.eventId === Number(eventId) &&
             b.status === "Confirmed"
    );
}

function getNextSeat(eventId) {
    const event = getEvent(eventId);

    if (!event) return null;

    const occupiedSeats = getActiveBookings(eventId)
        .map(b => b.seat);

    for (let seat = 1; seat <= event.capacity; seat++) {
        if (!occupiedSeats.includes(seat)) {
            return seat;
        }
    }

    return null;
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function formatCurrency(amount) {
    return "₹" + amount.toLocaleString("en-IN");
}

// ==========================================
// TICKET BOOKING FUNCTION
// ==========================================

function bookTicket(eventId, name, email, ticketType) {

    const event = getEvent(eventId);

    if (!event) {
        showToast("Please select a valid event.");
        return;
    }

    if (!name.trim() || !email.trim()) {
        showToast("Please enter all attendee details.");
        return;
    }

    if (!event.prices[ticketType]) {
        showToast("Invalid ticket type.");
        return;
    }

    const ticketId = "TKT" + Date.now() +
        Math.floor(Math.random() * 1000);

    const booking = {
        id: ticketId,
        eventId: event.id,
        name: name.trim(),
        email: email.trim(),
        ticketType: ticketType,
        amount: event.prices[ticketType],
        seat: null,
        status: "Waiting",
        timestamp: Date.now()
    };

    const seat = getNextSeat(event.id);

    if (seat !== null) {

        // Allocate first available seat
        booking.seat = seat;
        booking.status = "Confirmed";

        showToast("Booking confirmed! Seat: " + seat);

    } else {

        // Event full: add attendee to FIFO waitlist
        waitQueues.get(event.id).enqueue(ticketId);

        showToast("Event full! Added to waiting list.");
    }

    bookings.push(booking);
    attendees.push(booking);

    saveData();
    renderAll();
}

// ==========================================
// CANCELLATION FUNCTION
// ==========================================

function cancelBooking(ticketId) {

    const booking = bookings.find(b => b.id === ticketId);

    if (!booking || booking.status === "Cancelled") {
        showToast("Booking not found.");
        return;
    }

    const event = getEvent(booking.eventId);

    if (!event) return;

    if (booking.status === "Waiting") {

        // Remove waiting attendee from linked queue
        waitQueues.get(event.id).remove(ticketId);

    } else if (booking.status === "Confirmed") {

        // Cancel confirmed ticket
        booking.status = "Cancelled";
        booking.seat = null;

        // Transfer available seat to first waiting attendee
        promoteWaitlistedAttendee(event.id);

        saveData();
        renderAll();

        showToast("Booking cancelled successfully.");
        return;
    }

    booking.status = "Cancelled";
    booking.seat = null;

    saveData();
    renderAll();

    showToast("Booking cancelled successfully.");
}

// ==========================================
// WAITLIST PROMOTION FUNCTION
// ==========================================

function promoteWaitlistedAttendee(eventId) {

    const queue = waitQueues.get(Number(eventId));

    if (!queue || queue.isEmpty()) return;

    // FIFO: first person in queue gets the seat
    const nextTicketId = queue.dequeue();

    const nextBooking = bookings.find(
        b => b.id === nextTicketId &&
             b.status === "Waiting"
    );

    if (!nextBooking) {
        promoteWaitlistedAttendee(eventId);
        return;
    }

    const seat = getNextSeat(eventId);

    if (seat === null) {
        queue.enqueue(nextTicketId);
        return;
    }

    nextBooking.status = "Confirmed";
    nextBooking.seat = seat;

    showToast(
        nextBooking.name + " promoted from waitlist! Seat: " + seat
    );

    saveData();
}

// ==========================================
// ADD NEW EVENT FUNCTION
// ==========================================

function showEventForm() {
    document.getElementById("eventFormSection")
        .classList.toggle("hidden");
}

document.getElementById("eventForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const name = document.getElementById("newEventName").value.trim();
    const venue = document.getElementById("newEventVenue").value.trim();
    const date = document.getElementById("newEventDate").value;
    const capacity = Number(document.getElementById("newEventCapacity").value);
    const regular = Number(document.getElementById("newRegularPrice").value);
    const vip = Number(document.getElementById("newVipPrice").value);

    if (!name || !venue || !date || capacity < 1 ||
        regular < 0 || vip < 0 ||
        !Number.isInteger(capacity) ||
        !Number.isFinite(regular) ||
        !Number.isFinite(vip)) {
        showToast("Please enter valid event details.");
        return;
    }

    if (date < new Date().toLocaleDateString("en-CA")) {
        showToast("Event date cannot be in the past.");
        return;
    }

    const newEvent = {
        id: Date.now(),
        name: name,
        venue: venue,
        date: date,
        capacity: capacity,
        prices: {
            Regular: regular,
            VIP: vip,
            Premium: vip * 1.5
        }
    };

    events.push(newEvent);

    waitQueues.set(newEvent.id, new WaitQueue());

    saveData();
    renderAll();

    this.reset();
    document.getElementById("eventFormSection")
        .classList.add("hidden");

    showToast("New event created successfully!");
});

// ==========================================
// BOOKING FORM SUBMISSION
// ==========================================

document.getElementById("bookingForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const eventId = Number(document.getElementById("eventSelect").value);
    const name = document.getElementById("attendeeName").value;
    const email = document.getElementById("attendeeEmail").value;
    const ticketType = document.getElementById("ticketType").value;

    bookTicket(eventId, name, email, ticketType);

    this.reset();
});

// ==========================================
// EVENT DISPLAY FUNCTION
// ==========================================

function renderEvents() {

    const container = document.getElementById("eventList");
    const select = document.getElementById("eventSelect");

    container.innerHTML = "";
    select.innerHTML = "";

    if (events.length === 0) {
        container.innerHTML = '<p class="empty">No events available.</p>';
        select.innerHTML = '<option value="">No events available</option>';
        return;
    }

    events.forEach((event, index) => {

        const booked = getActiveBookings(event.id).length;
        const available = event.capacity - booked;
        const percentage = (booked / event.capacity) * 100;

        const icons = ["💻", "🎭", "🚀", "🎵", "🏆", "🎓"];

        container.innerHTML += `
            <div class="event-card">
                <div class="event-icon">${icons[index % icons.length]}</div>
                <h3>${escapeHTML(event.name)}</h3>

                <p class="event-info">📅 ${formatDate(event.date)}</p>
                <p class="event-info">📍 ${escapeHTML(event.venue)}</p>
                <p class="event-info">🎟 Capacity: ${event.capacity}</p>

                <div class="progress">
                    <div class="progress-fill"
                         style="width:${percentage}%"></div>
                </div>

                <p class="event-info">
                    ${available} seats available
                </p>

                <p class="event-info">
                    Regular: ${formatCurrency(event.prices.Regular)}
                    | VIP: ${formatCurrency(event.prices.VIP)}
                    | Premium: ${formatCurrency(event.prices.Premium)}
                </p>
            </div>
        `;

        select.innerHTML += `
            <option value="${event.id}">
                ${escapeHTML(event.name)}
            </option>
        `;
    });
}

// ==========================================
// BOOKING TABLE FUNCTION
// ==========================================

function renderBookings() {

    const table = document.getElementById("bookingTable");

    table.innerHTML = "";

    if (bookings.length === 0) {
        table.innerHTML = `
            <tr><td colspan="8" class="empty">
                No bookings available.
            </td></tr>
        `;
        return;
    }

    bookings.slice().reverse().forEach(booking => {

        const event = getEvent(booking.eventId);

        if (!event) return;

        let statusClass = "confirmed";

        if (booking.status === "Waiting") statusClass = "waiting";
        if (booking.status === "Cancelled") statusClass = "cancelled";

        table.innerHTML += `
            <tr>
                <td>${escapeHTML(booking.id)}</td>
                <td>${escapeHTML(booking.name)}</td>
                <td>${escapeHTML(event.name)}</td>
                <td>${escapeHTML(booking.ticketType)}</td>
                <td>${booking.seat ?? "-"}</td>
                <td>${formatCurrency(booking.amount)}</td>
                <td>
                    <span class="badge ${statusClass}">
                        ${booking.status}
                    </span>
                </td>
                <td>
                    ${booking.status !== "Cancelled" ? `
                        <button class="cancel-btn"
                            onclick="cancelBooking('${booking.id}')">
                            Cancel
                        </button>
                    ` : "-"}
                </td>
            </tr>
        `;
    });
}

// ==========================================
// WAITLIST DISPLAY FUNCTION
// ==========================================

function renderWaitlist() {

    const container = document.getElementById("waitlistContainer");

    let html = "";
    let count = 0;

    events.forEach(event => {

        const queue = waitQueues.get(event.id);

        if (!queue) return;

        queue.getAll().forEach(ticketId => {

            const booking = bookings.find(b => b.id === ticketId);

            if (!booking || booking.status !== "Waiting") return;

            count++;

            html += `
                <div class="wait-item">
                    <div>
                        <strong>${escapeHTML(booking.name)}</strong>
                        <p class="event-info">${escapeHTML(event.name)}</p>
                    </div>
                    <div>
                        <span class="badge waiting">Waiting #${count}</span>
                    </div>
                </div>
            `;
        });
    });

    container.innerHTML = html ||
        '<p class="empty">No attendees in the waiting list.</p>';
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function renderDashboard() {

    const totalSeats = events.reduce(
        (sum, event) => sum + event.capacity, 0
    );

    const confirmed = bookings.filter(
        b => b.status === "Confirmed"
    );

    const bookedCount = confirmed.length;

    const available = events.reduce(
        (sum, event) => sum + event.capacity -
            getActiveBookings(event.id).length, 0
    );

    const revenue = confirmed.reduce(
        (sum, booking) => sum + booking.amount, 0
    );

    document.getElementById("totalEvents").textContent = events.length;

    document.getElementById("totalBookings").textContent = bookedCount;

    document.getElementById("availableSeats").textContent = available;

    document.getElementById("totalRevenue").textContent =
        formatCurrency(revenue);
}

// ==========================================
// EVENT REVENUE REPORT
// ==========================================

function renderReports() {

    const table = document.getElementById("reportTable");

    table.innerHTML = "";

    events.forEach(event => {

        const confirmed = getActiveBookings(event.id);

        const booked = confirmed.length;

        const revenue = confirmed.reduce(
            (sum, b) => sum + b.amount, 0
        );

        const waiting = waitQueues.get(event.id).getAll().length;

        const available = event.capacity - booked;

        table.innerHTML += `
            <tr>
                <td>${escapeHTML(event.name)}</td>
                <td>${event.capacity}</td>
                <td>${booked}</td>
                <td>${available}</td>
                <td>${waiting}</td>
                <td>${formatCurrency(revenue)}</td>
            </tr>
        `;
    });
}

// ==========================================
// ATTENDEE ARRAY
// ==========================================

function generateAttendeeList() {

    attendees = bookings.filter(
        booking => booking.status === "Confirmed"
    );

    return attendees;
}

// ==========================================
// BASIC HTML OUTPUT PROTECTION
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ==========================================
// RENDER ALL SECTIONS
// ==========================================

function renderAll() {

    renderEvents();
    renderBookings();
    renderWaitlist();
    renderDashboard();
    renderReports();

    generateAttendeeList();
}

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

initializeQueues();
renderAll();

console.log("CampusEvents system initialized successfully.");
console.log("Total Events:", events.length);
console.log("Total Bookings:", bookings.length);
