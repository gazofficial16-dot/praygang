# PrayGang

Pray together, grow together. One link for Android and iPhone.

The app works in **practice mode** as soon as step 1 is done, with made-up friends. Steps 2 to 6 connect the real gang. Step 7 adds notifications. Buttons on these sites sometimes move or get renamed.

It's easiest on a laptop.

## 1. Put it on GitHub

1. Unzip the file you downloaded.
2. On github.com, tap **New repository**. Name it `praygang`, choose **Public**, and create it.
3. Choose **uploading an existing file**. Select everything inside the unzipped folder (the files, not the folder), and commit.
4. Open **Settings > Pages**. Under Branch, pick `main` and `/ (root)`, then Save.
5. After a minute or two the app is at `https://YOUR-NAME.github.io/praygang/`. Open it and try it.

## 2. Make the free database

1. Go to console.firebase.google.com with your Google account and create a project. You don't need Analytics. Stay on the free **Spark** plan.

## 3. Switch on accounts

1. Open **Authentication > Get started > Sign-in method**.
2. Choose **Email/Password**, enable it, and save. Nobody types an email: the app turns usernames into logins by itself.

## 4. Create the database and its rules

1. Open **Firestore Database > Create database**. Choose a place near you, such as Mumbai (`asia-south1`), and **production mode**.
2. Open the **Rules** tab, delete what's there, paste all of `firestore.rules`, and tap **Publish**.

Don't skip the rules. They are what keeps strangers out.

## 5. Connect the app

1. In **Project settings > General > Your apps**, tap the web icon `</>` and register an app. You don't need Hosting.
2. Copy the `const firebaseConfig = { ... };` block.
3. On GitHub open `config.js`, tap the pencil, and replace the same block. Keep the lines under it. Commit.

These settings are meant to be public. Never put a password or a "service account" key on GitHub.

## 6. Start your gang

1. Open your link. The practice note should be gone. If you tried practice mode, that gang disappears.
2. Pick your username, save the recovery code, and start a gang.
3. In **Gang**, tap **Invite someone** and send it to your friend.

**To install it:** on Android use Chrome's menu, then **Add to Home screen**. On iPhone use Safari's Share button, then **Add to Home Screen**, and open it from there before joining.

## 7. Notifications when someone sends a salam

1. Go to script.google.com with the same Google account and start a **New project**.
2. Delete what's there and paste all of `salam-sender.gs.txt`.
3. Near the top, put your project id between the quotes. It's `projectId` in `config.js`. Save.
4. Tap **Deploy > New deployment**, choose the type **Web app**, and set **Execute as: Me** and **Who has access: Anyone**. Deploy.
5. Google asks for permission and may say the app isn't verified, because it's your own script. Check that it shows your own email, then choose **Advanced** and continue.
6. Copy the **Web app URL** (it ends in `/exec`). On GitHub, put it in `config.js` between the quotes of `salamSender`. Commit.
7. Each person opens PrayGang, taps **Turn on** and allows notifications. iPhones need iOS 16.4 or later, with the app on the Home Screen.

## Good to know

- **Who sees what:** the gang sees each other's ticks, streaks and prayer times. As the owner of the Firebase project you can see everything stored in it, rest days too.
- **Location:** the exact spot stays on the phone. The gang gets a rough area of about 11 km, which can be turned off in **More**.
- **Rest days** are not shown to others in the app, but someone technical in the gang could find the marker in the data.
- **Recovery code:** without it, a lost account can't be opened again, not even by you.
- **Prayer times** use 18 degrees for Fajr and Isha. A mosque may differ by a few minutes.
- **Prayer alerts** come from the phone's calendar (**More > Add 30 days to my calendar**), so they work with the app closed.

Font: Baloo 2, under the SIL Open Font License (`baloo2-LICENSE.txt`).
