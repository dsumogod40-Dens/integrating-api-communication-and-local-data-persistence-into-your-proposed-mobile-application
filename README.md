# AgriRenta

AgriRenta is an Expo app for browsing and renting farm equipment. It uses Expo
Router and supports Android, iOS, and web.

## Run locally

```bash
npm install
npx expo start
```

Use the Expo CLI prompts to open the app on a device, emulator, or web browser.

## Equipment owner demo

The customer app remains the default at `/`. To open the equipment-owner
experience in the web preview, visit `/OwnerDashboard` (for example,
`http://localhost:8081/OwnerDashboard`). The owner tabs include the dashboard,
listings, add/edit equipment, availability, alerts, messages, profile, and a
commission summary.

Owner listings, rental requests, notifications, messages, profile details, and
availability are stored locally with AsyncStorage. The equipment photo and
paper pickers select files on the device; this demo does not upload those files
to an administrator or backend. Owner request/profile data is sample data and
does not synchronize with customer accounts. The dashboard also retrieves
Bunawan weather from the public Open-Meteo API; weather needs an internet
connection.

## Project structure

- `src/app/` contains the Expo Router routes for Home, Explore, equipment details,
  bookings, notifications, customer chat, and equipment-owner screens.
- `src/components/agri-renta.jsx` contains the shared screens and rental data.
- `src/components/agri-renta.styles.ts` contains the shared React Native styles.
- `assets/images/` contains the logo, banner, and equipment images.

React Native styles are kept in a `StyleSheet` file rather than a `.css` file so
the same layout works on iOS, Android, and web.

## Add or replace an image

Place the image in `assets/images/`, then reference it from
`src/components/agri-renta.jsx` with a static `require`, for example:

```js
image: require('@/assets/images/tractor.png')
```
Keep the filename and letter casing consistent with the `require` path.


npx create-expo-app@latest my-app

cd my-pp

npm install

exp://192.168.100.97:8082/--/OwnerDashboard