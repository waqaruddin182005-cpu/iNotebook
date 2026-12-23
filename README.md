# iNotebook

iNotebook is a MERN-stack note-taking app. Create an account to manage private notes, update your profile and password, see your note count, and export notes as JSON or CSV.

## Requirements

- Node.js and npm
- A running MongoDB instance

## Setup

1. Install the frontend dependencies:

   ```powershell
   npm install
   ```

2. Install the backend dependencies:

   ```powershell
   npm --prefix backend install
   ```

3. Create the backend environment file:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

4. Set `JWT_SECRET` in `backend\.env` to a unique, randomly generated secret. Set `MONGO_URI` to your MongoDB connection string. The example URI uses a local MongoDB instance.

5. Start the frontend and backend:

   ```powershell
   npm run both
   ```

The frontend is served at `http://localhost:3000`; the backend uses port `5000` by default.
