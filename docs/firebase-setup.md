# Turn on cloud save (Firebase)

Cloud save keeps Nathan's and Ethan's progress in the Firebase project `family-project-7e659`, so it is the same on the tablet and the computer. All of Math Quest's data goes in one collection called `kidMath`, so the project can hold other small projects too, each in its own collection.

You do these steps once, in the [Firebase console](https://console.firebase.google.com/project/family-project-7e659/overview).

## 1. Register the web app and copy its config

1. Click the gear icon next to **Project Overview**, then **Project settings**.
2. Under **Your apps**, click the **</>** (Web) button. If a web app is already listed, you can reuse it and skip to step 4.
3. Name it `Math Quest`, leave "Firebase Hosting" unchecked, and click **Register app**.
4. Copy the block that starts with `const firebaseConfig = {` and send it to Claude (or paste the values into `firebase-config.js`). These values are safe to share; they don't give access by themselves.

## 2. Create the Firestore database

1. In the left menu, open **Build > Firestore Database** and click **Create database**.
2. Keep the database ID `(default)` and pick a location near you (for example `us-central`). The location can't be changed later.
3. Choose **Start in production mode** and click **Create**.

If a Firestore database already exists for another project, skip this step.

## 3. Turn on Google sign-in

1. Open **Build > Authentication** and click **Get started** if you see it.
2. On the **Sign-in method** tab, click **Google**, switch it on, pick your support email, and **Save**.
3. On the **Settings** tab, open **Authorized domains**, click **Add domain**, and add `math-quest-kids-alpha.vercel.app`.

## 4. Set the security rules

1. Open **Firestore Database > Rules**.
2. Copy the rules from `firestore.rules` in this repo and put your own Google email where it says `YOUR_GOOGLE_EMAIL@gmail.com`. To let another parent in, add their email to the list: `["you@gmail.com", "other@gmail.com"]`.
3. If the editor already has rules for another project, don't delete them: add just the `match /kidMath/{document=**} { ... }` block next to the others.
4. Click **Publish**.

## 5. Sign in on each device

Open Math Quest, and on the "Who's playing?" screen tap **Turn on cloud save**, then sign in with the same Google email. Do this once on the tablet and once on the computer. Whatever progress is already on a device is uploaded and merged with the cloud copy.

If a device is offline, progress is still saved on it and uploads when it is back online.
