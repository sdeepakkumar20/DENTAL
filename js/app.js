// app.js

const bookingForm = document.getElementById('booking-form');

// Booking Form Submission
if (bookingForm) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const user = firebase.auth().currentUser;
        if (!user) {
            alert('You must be logged in to book an appointment.');
            return;
        }

        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        const service = document.getElementById('service').value;
        const date = document.getElementById('date').value;
        const time = document.getElementById('time').value;
        const issue = document.getElementById('issue').value;

        // CHECK AVAILABILITY
        const snapshot = await db.collection('appointments')
            .where('date', '==', date)
            .where('time', '==', time)
            .get();

        if (!snapshot.empty) {
            alert(`Sorry, the slot on ${date} at ${time} is already booked. Please choose another time.`);
            return;
        }

        // Add Booking
        db.collection('appointments').add({
            userId: user.uid,
            name: name,
            phone: phone,
            service: service,
            date: date,
            time: time,
            issue: issue,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'Confirmed'
        }).then(() => {
            alert('Appointment booked successfully!');
            bookingForm.reset();
        }).catch((error) => {
            console.error("Error adding document: ", error);
            alert('Error booking appointment: ' + error.message);
        });
    });
}

// Initialize listeners
firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        // User is logged in
    }
});

// Set min date to today
const dateInput = document.getElementById('date');
if (dateInput) {
    dateInput.min = new Date().toISOString().split("T")[0];
}
