const { google } = require('googleapis');
const { Readable } = require('stream');

// Konfigurasi otentikasi
const SCOPES = ['https://www.googleapis.com/auth/drive'];

// Fungsi untuk mendapatkan klien Google Drive yang terotentikasi
async function getAuthenticatedClient() {
  if (!process.env.GOOGLE_API_CREDENTIALS) {
    throw new Error('GOOGLE_API_CREDENTIALS environment variable is not set.');
  }

  const credentials = JSON.parse(process.env.GOOGLE_API_CREDENTIALS);

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });

  const client = await auth.getClient();
  return google.drive({ version: 'v3', auth: client });
}

/**
 * Mengunggah file ke folder Google Drive yang ditentukan.
 * @param {Buffer} fileBuffer Buffer dari file yang akan diunggah.
 * @param {string} fileName Nama file tujuan.
 * @param {string} mimeType Tipe MIME file.
 * @returns {Promise<object>} Objek metadata file yang diunggah dari Google Drive API.
 */
async function uploadFile(fileBuffer, fileName, mimeType) {
  if (!process.env.GOOGLE_DRIVE_FOLDER_ID) {
    throw new Error('GOOGLE_DRIVE_FOLDER_ID environment variable is not set.');
  }

  const drive = await getAuthenticatedClient();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

  const fileMetadata = {
    name: fileName,
    parents: [folderId],
  };

  const media = {
    mimeType: mimeType,
    body: Readable.from(fileBuffer),
  };

  const response = await drive.files.create({
    resource: fileMetadata,
    media: media,
    fields: 'id, name, webViewLink, webContentLink', // Mendapatkan link untuk dilihat dan diunduh
  });

  // Membuat file dapat diakses publik (siapa saja dengan link)
  await drive.permissions.create({
    fileId: response.data.id,
    resource: {
      role: 'reader',
      type: 'anyone',
    },
  });

  // Meminta kembali metadata file untuk mendapatkan link yang diperbarui setelah izin diubah
  const result = await drive.files.get({
    fileId: response.data.id,
    fields: 'id, name, webViewLink, webContentLink'
  });

  return result.data;
}

/**
 * Mendapatkan daftar file dari folder Google Drive yang ditentukan.
 * @returns {Promise<Array<object>>} Array objek metadata file.
 */
async function getFiles() {
  if (!process.env.GOOGLE_DRIVE_FOLDER_ID) {
    throw new Error('GOOGLE_DRIVE_FOLDER_ID environment variable is not set.');
  }

  const drive = await getAuthenticatedClient();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

  const response = await drive.files.list({
    q: `'${folderId}' in parents and trashed = false`,
    fields: 'files(id, name, webContentLink)',
    orderBy: 'createdTime desc',
  });

  return response.data.files;
}

module.exports = { uploadFile, getFiles };
