// Paste your Firebase settings over the block below (see README.md, step 5).
// These settings are meant to be public. The database rules are what protect the data.
const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// The web address of your salam sender (README.md, step 7). Leave it empty to go without notifications.
const salamSender = "";

window.PRAYGANG_CONFIG = firebaseConfig; // keep these two lines
window.PRAYGANG_SENDER = salamSender;
