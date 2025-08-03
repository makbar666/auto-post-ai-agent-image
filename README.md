# WhatsApp to Google Drive Image Bot

This project is a WhatsApp chatbot that listens for incoming images, uploads them to a specified Google Drive folder, and displays them in a simple web gallery.

## Features

- **WhatsApp Integration**: Receives images sent to a WhatsApp bot number.
- **Google Drive Upload**: Automatically uploads received images to a designated Google Drive folder.
- **Web Gallery**: Displays all uploaded images in a responsive web gallery.

## Prerequisites

- **Node.js**: v14 or higher.
- **A Facebook/Meta Developer Account**: To create a WhatsApp Business App.
- **A Google Cloud Platform Account**: To use the Google Drive API.
- **A Publicly Accessible URL**: For the WhatsApp webhook. Tools like [ngrok](https://ngrok.com/) are great for local development.

---

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository_url>
cd <repository_directory>

# Install dependencies
npm install
```

### 2. Configure Google Drive API

1.  **Create a Google Cloud Project**: Go to the [Google Cloud Console](https://console.cloud.google.com/) and create a new project.
2.  **Enable the Google Drive API**: In your project dashboard, go to "APIs & Services" > "Library" and search for "Google Drive API". Enable it.
3.  **Create a Service Account**:
    - Go to "APIs & Services" > "Credentials".
    - Click "Create Credentials" > "Service account".
    - Give it a name (e.g., "whatsapp-drive-uploader") and grant it the "Editor" role for simplicity, or more restricted roles for production.
    - After creating the account, go to the "Keys" tab for that service account, click "Add Key" > "Create new key", and choose **JSON**. A key file will be downloaded.
4.  **Create and Share a Google Drive Folder**:
    - Create a new folder in your Google Drive.
    - Click "Share" on the folder and add the service account's email address (e.g., `...gserviceaccount.com`) as an **Editor**.
    - Copy the **Folder ID** from the URL in your browser's address bar. The URL looks like `https://drive.google.com/drive/u/0/folders/THIS_IS_THE_FOLDER_ID`.

### 3. Configure WhatsApp Business API

1.  **Create a Meta App**: Go to [Meta for Developers](https://developers.facebook.com/), create a new app of type "Business".
2.  **Set up WhatsApp Product**: In your app dashboard, find the "WhatsApp" product and click "Set up".
3.  **API Setup**:
    - You will get a temporary **Access Token** and a **Phone Number ID**. For production, you should generate a permanent token.
    - You will also get a test phone number to send messages from.
4.  **Configure Webhook**:
    - Click "Configuration" under the WhatsApp dropdown in the sidebar.
    - You need a public URL for your webhook (e.g., from `ngrok`). Set the **Callback URL** to `https://your-public-url.com/webhook`.
    - Create a **Verify Token**. This can be any random, secret string (e.g., `my-secret-token-123`).
    - After setting the URL and token, click "Verify and Save".
    - Click "Manage" next to "Webhook fields" and subscribe to `messages`.

### 4. Set Up Environment Variables

1.  Create a `.env` file in the root of the project by copying the example file:
    ```bash
    cp .env.example .env
    ```
2.  Open the `.env` file and fill in the values:
    - `PORT`: The port for the server (e.g., 3000).
    - `WHATSAPP_VERIFY_TOKEN`: The verify token you created in the Meta App dashboard.
    - `WHATSAPP_ACCESS_TOKEN`: The access token from your Meta App.
    - `GOOGLE_API_CREDENTIALS`: Open the JSON key file you downloaded from Google Cloud, copy its entire content, and paste it here. It should be a single line.
    - `GOOGLE_DRIVE_FOLDER_ID`: The ID of the Google Drive folder you shared with the service account.

---

## Running the Application

1.  **Start the server:**
    ```bash
    npm start
    ```
2.  If you are developing locally, start `ngrok` to expose your local server to the internet:
    ```bash
    ngrok http 3000
    ```
    Use the `https` URL provided by ngrok as your webhook URL.
3.  **Open the Gallery**: Navigate to `http://localhost:3000` in your browser.
4.  **Send an Image**: Send an image to your bot's WhatsApp number. It should appear in the gallery shortly after.

## Project Structure

```
.
├── public/
│   ├── index.html      # The main gallery page
│   └── script.js       # Frontend logic to fetch and display images
├── google-drive.js     # Handles all Google Drive API interactions
├── server.js           # The main Express server file, handles webhooks and API
├── package.json        # Project dependencies and scripts
├── .env.example        # Example environment variables
└── README.md           # This file
```
