# WasteWise - Smart Waste Management

A web app to report and track waste complaints.
Live demo: https://wastewise-hnjh.vercel.app/

## Features
- Submit a waste report with location and category
- Update status: Pending, In Progress, Resolved
- Dashboard with report counts
- Recycling guide
- Data saved in MongoDB

## Tech Stack
Next.js, React, Tailwind CSS, MongoDB Atlas, Mongoose

## Run Locally
1. Run: npm install
2. Create a .env.local file containing: MONGODB_URI=your_connection_string
3. Run: npm run dev
4. Open http://localhost:3000

## Future Improvements
- Interactive map
- Photo upload
- Login and worker assignment