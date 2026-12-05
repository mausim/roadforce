ROADFORCE — ROAD DAMAGE REPORTING SYSTEM
==========================================

FILES
- index.html: page structure, forms, dashboard, dialogs and RoadForce logo
- style.css: neon cyan / purple / dark navy visual theme and responsive layout
- script.js: login/register, issue reporting, photo preview, GPS capture, tracking,
  notifications, dashboard filters, admin assignment/status/priority and CSV export

RUN
1. Extract the ZIP.
2. Open the RoadForce folder in VS Code.
3. Open index.html with Live Server.
4. Use the demo admin account below to access the municipal admin workspace.

DEMO ADMIN LOGIN
Email: admin@roadforce.demo
Password: ForceAdmin26

CITIZEN ACCOUNT
Use Login / Sign up to create a local demo citizen account. Password must be at
least 6 characters. Use an email address you can type again to log in.

FEATURES INCLUDED
- Citizen registration and login
- Road issue report form with category, priority, location and description
- Optional image upload and preview
- Browser GPS location capture (requires permission and localhost/HTTPS)
- Unique complaint ID for every report
- Complaint tracking by ID
- Status, priority and maintenance team management in admin workspace
- Internal authority notes
- In-app notifications for submissions and admin updates
- Dashboard totals, search and status/priority filters
- CSV export for admin
- Responsive layout for desktop and mobile

IMPORTANT PROJECT LIMITATION
This is a front-end prototype for demonstration. Data is saved in localStorage
inside the current browser only. It is NOT a production-ready multi-user system:
citizens using another device/browser will not share reports. Demo login is not
secure authentication, and admin credentials are visible in this source code.
Images are stored in browser storage as data URLs and may use significant space.

TO MAKE IT A REAL MULTI-USER PROJECT
Connect a backend such as Firebase or Supabase:
- Authentication for citizen and admin roles
- Database tables/collections for users, reports, teams, status history and notifications
- Cloud storage for issue photographs
- Server-side access rules so citizens can only edit their own reports and only admins
  can change priorities, assign teams, reject or resolve complaints
- Cloud notifications/email/SMS if required
- Map provider for showing reported locations

IMAGE NOTE
The page uses remote Unsplash photos for the hero background. An internet connection
is required for those remote images. The RoadForce logo is a built-in SVG, so there
is no separate logo image file to manage.

