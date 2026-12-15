# Turn on cloud save (Firebase)

Cloud save keeps Nathan's and Ethan's progress in the Firebase project `family-project-7e659`, so it is the same on the tablet and the computer. All of Math Quest's data goes in one collection called `kidMath`, so the project can hold other small projects too, each in its own collection.

There is no sign-in. Anyone who opens the app can see the kids' progress, and could change it. The rules below block deleting and only allow the kids' own documents.

You do these steps once, in the [Firebase console](https://console.firebase.google.com/project/family-project-7e659/overview).

## 1. Register the web app (done)

The config from **Project settings > Your apps** is already in `firebase-config.js`.

## 2. Create the Firestore database (done)

## 3. Set the security rules

1. Open **Firestore Database > Rules**.
2. Replace what's there with the rules in `firestore.rules` in this repo. If the editor has rules for another project you want to keep, add only the `match /kidMath/{kid} { ... }` block next to them.
3. Click **Publish**.

When you add a kid later, add their profile id to the list in the rules too, for example `["nathan", "ethan", "anna"]`.

## 4. Open the app

Open Math Quest on each device. The "Who's playing?" screen says "Progress is saved to the cloud" when it's working. Whatever progress is already on a device is uploaded and merged with the cloud copy.

If a device is offline, progress is still saved on it and uploads when it is back online.
