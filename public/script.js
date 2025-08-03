document.addEventListener('DOMContentLoaded', () => {
  const gallery = document.getElementById('image-gallery');

  async function fetchAndDisplayImages() {
    try {
      const response = await fetch('/api/images');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const images = await response.json();

      gallery.innerHTML = ''; // Kosongkan galeri sebelum menambahkan gambar baru

      if (images.length === 0) {
        gallery.innerHTML = '<p>No images found. Send an image to the WhatsApp bot to get started!</p>';
        return;
      }

      images.forEach(image => {
        const imgElement = document.createElement('img');
        imgElement.src = image.url;
        imgElement.alt = image.name;
        gallery.appendChild(imgElement);
      });

    } catch (error) {
      console.error('Failed to fetch images:', error);
      gallery.innerHTML = '<p>Could not load images. Please try again later.</p>';
    }
  }

  // Panggil fungsi untuk memuat gambar saat halaman dibuka
  fetchAndDisplayImages();
});
