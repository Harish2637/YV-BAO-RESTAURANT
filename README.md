# YV Restaurant Website

Premium responsive YV Restaurant website built with React, Vite, Tailwind CSS, TypeScript, Express, and tRPC. The downloadable version uses local JSON storage so it can run without MySQL or a cloud database.

## Included

- Responsive dark/gold restaurant website
- 18 focused menu sections with 111 menu items
- Veg/Non-Veg filtering and quantity controls
- GPay/UPI and Cash on Delivery ordering
- Google Apps Script backend in `google-apps-script/code.gs`
- Google Sheet columns for item, price, quantity, total, and status
- Secure owner login and live menu management dashboard
- YV EXPERIENCE section and restaurant location information
- All website images bundled locally in the project

## Run locally with npm

```bash
npm install
npm run dev
```

Open the local address shown in the terminal, normally `http://localhost:3000`.

## Production build

```bash
npm run check
npm run build
npm run start
```

## Local images

All website images are bundled under `client/public/ai-food` and `client/public/local-assets`. The website does not need a remote image service to display the bundled menu and experience images.

## Local owner dashboard

The downloaded project stores menu changes, the owner account, uploaded menu images, and a generated session secret in the local `data/` folder. No `DATABASE_URL`, MySQL server, or manually created `JWT_SECRET` is required. The first `npm run dev` creates this folder automatically. Read `local-setup.txt` for the initial owner login details. After signing in, use **Owner settings** to change the username and password. If the password is forgotten, stop the server and run `npm run owner:reset -- --username NewUsername --password NewPassword123`; this preserves the menu data. Keep `data/` private and do not upload it to GitHub.

## Google Apps Script

Copy `google-apps-script/code.gs` into the Apps Script project bound to the restaurant Google Sheet. Deploy it as a Web app with access set to **Anyone**, then make sure the frontend `APPS_SCRIPT_URL` in `client/src/pages/Home.tsx` points to the deployed `/exec` URL.

The script creates an `Orders` sheet with these columns:

`Date & Time`, `Order ID`, `Name`, `Phone No`, `Order Type`, `Order Instruction`, `Item`, `Price`, `Quantity`, `Total`, `Status`
