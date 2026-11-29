
# 🎓 College Event Management & Ticketing System

## Project 16

A web-based College Event Management and Ticketing System
developed using HTML, CSS, and JavaScript.

The system helps college organizers manage events, ticket
registrations, seat allocation, cancellations, waiting lists,
attendee records, and revenue reports.

---

## 📌 Project Overview

College events require an organized system for handling
registrations, allocating seats, managing ticket types,
and tracking revenue.

This project provides a centralized dashboard where
students can book event tickets and administrators can
manage registrations and event information.

The system uses arrays, objects, functions, loops,
pointers-inspired linked nodes, and queue operations
to demonstrate fundamental programming concepts.

## ✨ Features

### 1. Event Management
- View upcoming college events.
- Display event date and venue.
- Set event capacity.
- Add new college events.
- Set ticket prices.

### 2. Ticket Booking
- Register attendees.
- Enter name and email.
- Select an event.
- Choose Regular, VIP, or Premium tickets.
- Automatically allocate available seats.
- Generate unique ticket IDs.

### 3. Cancellation Management
- Cancel confirmed bookings.
- Cancel waiting-list registrations.
- Automatically release cancelled seats.
- Promote the next waiting attendee.

### 4. FIFO Waiting List
- Maintain a first-come-first-served queue.
- Use linked nodes with next pointers.
- Insert new attendees at the rear.
- Remove attendees from the front.
- Maintain a separate queue for each event.

### 5. Revenue Management
- Calculate revenue per event.
- Calculate total ticket sales.
- Display available seats.
- Count confirmed bookings.
- Generate event-wise reports.

### 6. Data Management
- Store event information.
- Maintain attendee records.
- Store booking information.
- Preserve data using browser Local Storage.

---

## 🛠 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Application logic |
| Local Storage | Browser data persistence |

---

## 📂 Project Structure

College-Event-Management/
│
├── index.html
├── style.css
├── script.js
└── README.md

---

## 🚀 How to Run the Project

1. Install Visual Studio Code.
2. Create a folder named College-Event-Management.
3. Create four files:
   - index.html
   - style.css
   - script.js
   - README.md
4. Paste the respective code into each file.
5. Save all files.
6. Open index.html in a web browser.
7. Alternatively, use the Live Server extension in VS Code.

The application will start with three sample college events.

---

## 🧠 Syllabus Topics Applied

### CO1: Problem Solving and Algorithms
The system uses logical steps for booking, cancellation,
seat allocation, and waiting-list management.

### CO2: Control Structures and Input/Output
Conditional statements validate attendee information,
ticket types, event capacity, and booking status.

### CO3: Arrays, Loops and Structures
Arrays store events and attendee records.
Objects represent events, attendees, and tickets.
Loops generate event cards, booking tables, and reports.

### CO4: Pointers and Dynamic Memory
The waiting list is implemented using linked nodes.
Each node contains a reference to the next node.
Attendee records are dynamically created as bookings
are submitted.

JavaScript automatically manages memory, so this
demonstrates dynamic object allocation rather than
manual malloc/free memory management in C.

### CO5: Integrated Programming Application
All the concepts are combined into one complete
event management application.

---

## 📊 Data Structures Used

| Data Structure | Application |
|---|---|
| Arrays | Events and attendee records |
| Objects | Event and ticket structures |
| Functions | Booking and cancellation |
| Linked List | Waiting-list nodes |
| Queue | First-come-first-served registration |
| Local Storage | Persistent browser records |

---

## 🔄 Booking Algorithm

1. Start the application.
2. Select an event.
3. Enter attendee information.
4. Select ticket type.
5. Check event availability.
6. If a seat is available:
   - Allocate the first available seat.
   - Confirm the booking.
7. Otherwise:
   - Insert attendee into the waiting queue.
8. Save booking information.
9. Update reports and dashboard.
10. End.

---

## 🔄 Cancellation Algorithm

1. Enter or select the ticket ID.
2. Find the booking record.
3. Check booking status.
4. If confirmed:
   - Cancel the booking.
   - Release the seat.
   - Check the waiting queue.
5. If a waiting attendee exists:
   - Remove the first attendee.
   - Allocate the released seat.
   - Confirm their booking.
6. Update reports.
7. End.

---

## 📈 Expected Output

The system displays:

- College event cards.
- Ticket booking form.
- Attendee and booking table.
- Waiting-list records.
- Available seat information.
- Event-wise revenue reports.
- Total revenue dashboard.

---

## 🔮 Future Enhancements

- Admin login and authentication.
- QR-code ticket generation.
- Online payment integration.
- Email ticket confirmation.
- Database integration using MySQL.
- Downloadable attendee reports.
- Event analytics and graphical charts.

---

## 📝 Conclusion

The College Event Management & Ticketing System
successfully demonstrates the implementation of
fundamental programming concepts in a practical
real-world application.

It provides an organized method for event registration,
ticket booking, seat allocation, cancellation, waiting-list
management, and revenue calculation.

The project combines problem-solving techniques,
control structures, arrays, objects, functions, dynamic
memory concepts, and queue-based data structures.

---

**Project:** College Event Management & Ticketing System

**Project Number:** 16

**Technologies:** HTML, CSS, JavaScript

**Status:** Completed
