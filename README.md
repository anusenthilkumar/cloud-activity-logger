# Cloud-Based Employee Activity Logger

A full-stack, cloud-based mini-project designed to demonstrate fundamental web architecture on Microsoft Azure. This project tracks employee activity status, automatically logging active/inactive times, and simulating real-time presence.

---

## 📁 Project Structure

```
azure-activity-logger/
│
├── public/                 # Frontend Website
│   ├── index.html          # Login Page
│   ├── dashboard.html      # Main Dashboard Page
│   ├── style.css           # Vanilla CSS (Modern Glassmorphism)
│   └── app.js              # Vanilla JavaScript logic
│
├── package.json            # Node.js dependencies
├── server.js               # Express API and web server
├── db.js                   # Azure SQL DB connection config
├── database.sql            # Table schemas for Azure
├── .env.example            # Environment variables template
└── README.md               # You are here!
```

---

## ☁️ AZURE SETUP GUIDE (Step-by-Step)

### 1. Create Resource Group
1. Log into the Azure Portal (portal.azure.com).
2. Search for "Resource groups" and click **Create**.
3. Name it `ActivityLogger-RG` and select your region. Click **Review + Create**.

### 2. Create Azure SQL Database (Free Tier)
1. Search for "SQL databases" in the portal. Click **Create**.
2. Select your `ActivityLogger-RG` resource group.
3. Database name: `LoggerDB`.
4. Under **Server**, click **Create new**.
   - Server name: `activity-logger-server-123` (must be globally unique).
   - Authentication: Use "SQL authentication". Type a username and password (save these!).
5. **CRITICAL STEP (For Free Tier)**: Under "Compute + storage", click **Configure database**. Select **Basic** or look for the "Apply Free database offer" button to use the free tier limit.
6. Click **Review + Create**, then **Create**.

### 3. Configure Database Firewall
1. Once deployed, click **Go to resource**.
2. On the left sidebar, select **Set server firewall**.
3. Under "Public network access", select "Selected networks".
4. Click **+ Add your client IPv4 address** (so your local computer can connect).
5. Check the box underneath saying **"Allow Azure services and resources to access this server"** (so the App Service can access it later).
6. Click **Save** at the bottom.

### 4. Setup Database Tables
1. Still in the Database view, search for **Query editor (preview)** on the left menu.
2. Login with the SQL credentials you just created.
3. Open the `database.sql` file in this project folder, copy all the contents, paste them into the query editor, and click **Run**.
4. You should see "Query succeeded". 

---

## 🔗 DATABASE CONNECTION SETUP (Local)

To run this locally and connect to your Azure DB:
1. Rename `.env.example` to `.env`.
2. Open `.env` and fill in your details:
   - `DB_USER`: Your SQL username.
   - `DB_PASSWORD`: Your SQL password.
   - `DB_NAME`: `LoggerDB`.
   - `DB_SERVER`: `activity-logger-server-123.database.windows.net` (Find this on the DB overview page).

*(Note: If you run the project without doing this, it will automatically start in **Mock Mode** using fake arrays so you can still test the UI!)*

---

## 💻 LOCAL RUN GUIDE

1. Open a terminal in the folder containing this README.
2. Install the necessary node modules:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. Open your browser and go to `http://localhost:3000`.
5. Login using one of the sample accounts created in the DB (or in Mock mode):
   - **Username**: `admin`
   - **Password**: `password123`

---

## 🚀 DEPLOYMENT GUIDE (Azure App Service)

### Method: VS Code Deployment (Easiest Beginner Way)

1. In the Azure Portal, search for "App Services" and click **Create** -> **Web App**.
2. **Resource Group**: `ActivityLogger-RG`.
3. **Name**: `my-activity-logger-app` (Must be unique).
4. **Publish**: Select "Code".
5. **Runtime stack**: "Node 20 LTS".
6. **Operating System**: Linux.
7. **Pricing Plan**: Under "Pricing plan" choose "Free F1" to ensure you don't get charged.
8. Click **Review + Create** -> **Create**.
9. Once deployed, click **Go to resource**.
10. Click **Environment variables** or **Configuration** on the left menu.
11. Add **New application settings** matching your `.env` file (`DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SERVER`). Don't forget to click **Save**.
12. Now open VS Code, install the **Azure App Service** extension.
13. Sign in to Azure in VS Code.
14. Right-click the `azure-activity-logger` project folder in VS Code, click **Deploy to Web App...**, select your new App Service, and confirm.
15. Your app is now live!

---

## 🧪 SAMPLE DEMO FLOW

1. Login as `admin`.
2. Observe the dashboard. Notice the "Auto-refreshing every 5s" mechanism.
3. Click "Go AFK" manually or don't touch the mouse/keyboard for 5 minutes. The inactivity alert will trigger and automatically log an "Inactive" status to the database.
4. Move your mouse or click "Set Active" - the alert disappears and it logs your return as "Active"!
5. View the real-time timeline in the Activity Logs table.

---

## ⚠️ ERROR FIX SECTION

### "Login Failed / Invalid Credentials"
- **Fix**: Make sure you ran the `database.sql` script correctly in the Azure Query Editor. You can verify by running `SELECT * FROM Employees;`. Check your connection string in `.env`.

### "IP Address not allowed to access server"
- **Fix**: Your home IP address changed. Go back to Azure Portal -> SQL Database -> Set server firewall -> Add client IP again.

### "Self-signed certificate in certificate chain"
- **Fix**: Open `db.js`. Look for `trustServerCertificate: false` in the config object and change it to `true`.

### "Website is down or showing application error on Azure"
- **Fix**: On Azure App service, go to Configuration -> General Settings. Ensure the startup command is blank or exactly `node server.js`. Also, ensure you added the Environment Variables (App Settings) correctly!
