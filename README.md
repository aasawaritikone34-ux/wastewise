# WasteWise - Smart Waste Management

A web app to report and track waste complaints.

Live demo: https://wastewise-hnjh.vercel.app/

## Features
- Submit reports with location, category, priority and photo
- Track status: Pending, In Progress, Resolved
- Assign workers and view their open tasks
- Search and filter reports
- Map showing report counts for four areas in Pune
- Download reports as CSV
- Admin password required to update or delete reports

## Tech Stack
Next.js, React, Tailwind CSS, MongoDB Atlas, Mongoose, Leaflet

## Run Locally
1. Run: npm install
2. Create a .env.local file with MONGODB_URI and ADMIN_PASSWORD
3. Run: npm run dev
4. Open http://localhost:3000

## Future Improvements
- Separate logins for admins and workers
- Manage workers and areas from the app