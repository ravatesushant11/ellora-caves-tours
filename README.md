# Ellora Caves Tours Booking Website

Full-stack local booking website with:

- Public tour website
- Booking API
- SQLite database
- WhatsApp booking confirmation flow
- Admin login and booking dashboard
- Admin create/read/update/delete booking tools
- Admin tour create/update/delete controls
- Time-slot booking with duplicate slot blocking
- Past dates and Tuesdays blocked
- Newsletter capture

## Run Locally

Use the bundled Node runtime or any recent Node.js version:

```powershell
C:\Users\Asus\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe server.mjs
```

Then open:

- Website: http://127.0.0.1:4173/
- Admin: http://127.0.0.1:4173/admin.html
- Admin password: `Sahdev@6586`

Before deployment, set a stronger password and secret:

```powershell
$env:ADMIN_PASSWORD="your-strong-password"
$env:ADMIN_SECRET="your-long-random-secret"
node server.mjs
```

## WhatsApp Booking

The public booking forms save the booking in SQLite and open WhatsApp with a prefilled message to:

```text
9970386586
```

Message includes:

- Full Name
- Contact No
- Date
- Time Slot
- Selected Tour
- Number of People

## Database

The SQLite database is created automatically at:

```text
data/ellora.sqlite
```

Tables:

- `tours`
- `bookings`
- `newsletter`
