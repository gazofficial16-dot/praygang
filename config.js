// Paste your Firebase settings over the block below (see README.md, step 5).
// These settings are meant to be public. The database rules are what protect the data.
const firebaseConfig = {
  apiKey: "AIzaSyBF_h_5p3E-F2Nl9jGOXHSP7IqBGwW3aBI",
  authDomain: "pray-gang-the-app.firebaseapp.com",
  projectId: "pray-gang-the-app",
  storageBucket: "pray-gang-the-app.firebasestorage.app",
  messagingSenderId: "331428048870",
  appId: "1:331428048870:web:c2b9b510dcdff1661ef027",
  measurementId: "G-8K6PVJX823"
};

// The web address of your salam sender (README.md, step 7). Leave it empty to go without notifications.
const salamSender = "https://script.google.com/macros/s/AKfycbx1KhRlLN23FnRw1b1bNvPXsZBuMs21pSXGY8ZyulDBKJFNDZuMLk0LgoUf8LGT1FRu/exec";

window.PRAYGANG_CONFIG = firebaseConfig; // keep these two lines
window.PRAYGANG_SENDER = salamSender;
