require('dotenv').config();
const express = require('express');
const path = require('path');
const axios = require('axios');
const { uploadFile, getFiles } = require('./google-drive');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware untuk parsing JSON. Penting untuk webhook WhatsApp.
app.use(express.json());

// Melayani file statis dari direktori 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Endpoint untuk verifikasi webhook oleh WhatsApp
app.get('/webhook', (req, res) => {
  const verify_token = process.env.WHATSAPP_VERIFY_TOKEN;

  let mode = req.query['hub.mode'];
  let token = req.query['hub.verify_token'];
  let challenge = req.query['hub.challenge'];

  if (mode && token) {
    if (mode === 'subscribe' && token === verify_token) {
      console.log('WEBHOOK_VERIFIED');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  }
});

// Endpoint untuk menerima notifikasi dari WhatsApp
app.post('/webhook', async (req, res) => {
  const entry = req.body.entry && req.body.entry[0];
  const changes = entry && entry.changes && entry.changes[0];
  const value = changes && changes.value;
  const message = value && value.messages && value.messages[0];

  if (message && message.type === 'image') {
    const mediaId = message.image.id;
    const from = message.from;
    console.log(`Received image with media ID: ${mediaId} from ${from}`);

    try {
      // 1. Dapatkan URL media dari ID
      const mediaUrlResponse = await axios.get(
        `https://graph.facebook.com/v19.0/${mediaId}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          },
        }
      );
      const mediaUrl = mediaUrlResponse.data.url;

      // 2. Unduh gambar sebagai buffer
      const imageResponse = await axios.get(mediaUrl, {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        },
        responseType: 'arraybuffer',
      });
      const imageBuffer = Buffer.from(imageResponse.data, 'binary');
      const mimeType = imageResponse.headers['content-type'];
      const fileName = `${from}_${Date.now()}.jpg`;

      // 3. Unggah ke Google Drive
      const uploadedFile = await uploadFile(imageBuffer, fileName, mimeType);
      console.log(`Successfully uploaded file to Google Drive: ${uploadedFile.name} (${uploadedFile.webViewLink})`);

    } catch (error) {
      console.error('Failed to process image:', error.response ? error.response.data : error.message);
    }
  }

  res.sendStatus(200); // Selalu kirim status 200 OK
});


// Endpoint untuk galeri gambar
app.get('/api/images', async (req, res) => {
  try {
    const files = await getFiles();
    // Kita hanya perlu mengirimkan informasi yang relevan ke frontend
    const images = files.map(file => ({
      id: file.id,
      name: file.name,
      // webContentLink adalah link unduh langsung
      url: file.webContentLink.replace('&export=download', ''),
    }));
    res.json(images);
  } catch (error) {
    console.error('Failed to get files from Google Drive:', error.message);
    res.status(500).json({ error: 'Failed to retrieve images.' });
  }
});

// Rute dasar untuk mengecek apakah server berjalan
app.get('/api/status', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
