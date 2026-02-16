// auth.js

// Auth State Observer
firebase.auth().onAuthStateChanged((user) => {
    const navLogin = document.getElementById('nav-login');
    const navSignup = document.getElementById('nav-signup');
    const navLogout = document.getElementById('nav-logout');
    const navUser = document.getElementById('nav-user'); // Booking/Profile link

    if (user) {
        // User is signed in
        if (navLogin) navLogin.classList.add('d-none');
        if (navSignup) navSignup.classList.add('d-none');
        if (navLogout) navLogout.classList.remove('d-none');
        if (navUser) navUser.classList.remove('d-none');
    } else {
        // User is signed out
        if (navLogin) navLogin.classList.remove('d-none');
        if (navSignup) navSignup.classList.remove('d-none');
        if (navLogout) navLogout.classList.add('d-none');
        if (navUser) navUser.classList.add('d-none');
    }
});

// Signup Flow
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        firebase.auth().createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // Signed in 
                alert('Account created successfully!');
                window.location.href = 'index.html';
            })
            .catch((error) => {
                alert(error.message);
            });
    });
}

// Login Flow
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        firebase.auth().signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // Signed in
                window.location.href = 'index.html';
            })
            .catch((error) => {
                alert(error.message);
            });
    });
}

// Logout Function
function logoutUser() {
    firebase.auth().signOut().then(() => {
        alert('Logged out successfully.');
        window.location.href = 'index.html';
    }).catch((error) => {
        console.error(error);
    });
}
