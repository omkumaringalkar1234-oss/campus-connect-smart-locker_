# Campus Connect — Smart Locker Frontend Prototype

This is a standalone, responsive frontend prototype for the Smart Lost & Found Locker.

## Run it
1. Extract the ZIP.
2. Open `index.html` in a browser, or open the folder in Antigravity / VS Code.
3. For best local development, use a simple local web server (for example, VS Code Live Server).

## Demo behaviour
- Student dashboard, deposit form, activity page, and admin view.
- Deposit and collection flows use a simulated OTP: **246810**.
- First successful collection changes the item's status to collected.
- Admin view displays the account names recorded by this browser session.
- One-compartment occupancy is simulated.

## Important limitations
This is frontend-only. It does NOT send real email/SMS OTPs, authenticate real students, save data to Firebase, or control an ESP32/physical lock. Data resets when the page is refreshed. Complaint submissions are also demo-only and are not sent to college staff. Do not use it to store real student personal information.

## Planned next steps
1. Connect Firebase Authentication.
2. Add Firestore data model and Storage uploads.
3. Implement secure OTP creation/verification in Cloud Functions.
4. Implement atomic first-valid-OTP-wins collection sessions.
5. Add authenticated ESP32 command and door-state reporting.
6. Add role-based admin access and privacy/retention controls.
