# Web Analysis & Journal Co-Citation System

Aplikasi web untuk analisis website menggunakan web crawler & PageRank, serta analisis ko-sitasi jurnal ilmiah.

## 📋 Fitur

### 1. Web Crawler & PageRank Analysis
- Crawling website dengan depth dan limit yang dapat dikonfigurasi
- Visualisasi graph koneksi antar website
- Perhitungan PageRank untuk menentukan website paling penting
- Interactive graph visualization dengan Vis.js

### 2. Journal Co-Citation Analysis
- Input data jurnal dan referensinya
- Analisis ko-sitasi antar jurnal
- Visualisasi citation network dan co-citation links
- Ranking jurnal berdasarkan co-citation score
- Interactive graph dengan toggle citation/co-citation

## 🚀 Cara Menjalankan dengan Docker

### Prasyarat
- Docker dan Docker Compose terinstal
- Port yang akan digunakan tersedia (default: 5000)

### Langkah 1: Build Docker Image
```bash
docker-compose build
```

### Langkah 2: Jalankan Container
```bash
docker-compose up -d
```

### Langkah 3: Akses Aplikasi
Buka browser dan akses:
```
http://localhost:5000
```

### Melihat Logs
```bash
docker-compose logs -f
```

### Stop Container
```bash
docker-compose down
```

## 🔧 Konfigurasi Port untuk Mahasiswa

Jika aplikasi akan di-deploy di server yang sama untuk beberapa mahasiswa, ubah port di file `docker-compose.yml`:

```yaml
ports:
  - "5001:5000"  # Mahasiswa 1
  # atau
  - "5002:5000"  # Mahasiswa 2
  # atau
  - "5003:5000"  # Mahasiswa 3
  # dst...
```

Kemudian akses di:
- Mahasiswa 1: `http://server-ip:5001`
- Mahasiswa 2: `http://server-ip:5002`
- Mahasiswa 3: `http://server-ip:5003`

## 📦 Cara Menjalankan Tanpa Docker

### Install Dependencies
```bash
pip install -r requirements.txt
```

### Jalankan Aplikasi
```bash
python app.py
```

## 🎯 Cara Penggunaan

### Web Crawler
1. Klik tab "Web Crawler & PageRank"
2. Masukkan URL website (contoh: wikipedia.org)
3. Klik "Start Crawling"
4. Tunggu proses crawling selesai
5. Lihat visualisasi graph dan ranking PageRank

### Journal Analysis
1. Klik tab "Journal Co-Citation Analysis"
2. Pilih salah satu cara input:
   - **Manual**: Isi form untuk menambahkan jurnal satu per satu
   - **JSON**: Paste data JSON dengan format:
     ```json
     [
       {
         "id": "J1",
         "title": "Judul Jurnal",
         "references": ["J2", "J3", "J4"]
       }
     ]
     ```
   - **Sample Data**: Klik "Load Sample Data" untuk contoh
3. Klik "Analyze Co-Citation"
4. Lihat visualisasi network dan ranking ko-sitasi

## 🧮 Penjelasan Ko-Sitasi

**Ko-Sitasi (Co-Citation)** adalah metrik yang mengukur seberapa sering dua jurnal dikutip bersama-sama oleh jurnal lain.

**Contoh:**
- Jurnal A mengutip Jurnal X dan Y
- Jurnal B mengutip Jurnal X dan Y
- Maka Jurnal X dan Y memiliki ko-sitasi = 2

**Interpretasi:**
- Ko-sitasi tinggi = kedua jurnal sering dikutip bersama
- Menunjukkan kedekatan topik atau relevansi antar jurnal
- Berguna untuk analisis bibliometrik dan pemetaan ilmu pengetahuan

## 🛠️ Teknologi yang Digunakan

- **Backend**: Python, Flask
- **Web Crawling**: BeautifulSoup, Requests
- **Graph Analysis**: NetworkX, NumPy
- **Frontend**: HTML, CSS, JavaScript
- **Visualization**: Vis.js Network
- **Containerization**: Docker, Docker Compose

## 📂 Struktur Project

```
PPW PROJECT/
├── app.py                 # Main Flask application
├── crawler.py             # Web crawler & PageRank
├── journal_analyzer.py    # Journal co-citation analyzer
├── requirements.txt       # Python dependencies
├── Dockerfile            # Docker configuration
├── docker-compose.yml    # Docker Compose configuration
├── templates/
│   └── index.html        # Main HTML template
├── static/
│   ├── style.css         # Styling
│   └── script.js         # Frontend logic
└── README.md            # Documentation
```

## 🔍 API Endpoints

- `GET /` - Halaman utama
- `POST /crawl` - Endpoint untuk web crawling
- `POST /analyze-journals` - Endpoint untuk analisis jurnal
- `GET /health` - Health check

## 📊 Statistik yang Ditampilkan

### Web Crawler
- **Total URLs**: Jumlah halaman yang berhasil di-crawl
- **Total Links**: Jumlah koneksi antar website
- **Max Depth**: Kedalaman maksimal crawling

### Journal Analysis
- **Total Journals**: Jumlah jurnal dalam dataset
- **Total Citations**: Jumlah total sitasi
- **Co-Citations**: Jumlah pasangan ko-sitasi yang ditemukan

## 🎨 Fitur Visualisasi

### Web Crawler Graph
- Node size berdasarkan PageRank score
- Warna gradient berdasarkan importance (pink = tinggi, abu = rendah)
- Interactive: zoom, pan, click, hover
- Physics simulation untuk layout otomatis

### Journal Citation Network
- Toggle untuk show/hide citation dan co-citation links
- Citation links (biru, solid) menunjukkan sitasi langsung
- Co-citation links (hijau, dashed) menunjukkan ko-sitasi
- Node size berdasarkan citation frequency

## 🐳 Docker Commands

```bash
# Build image
docker-compose build

# Start containers
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# Remove all (containers, volumes, images)
docker-compose down -v --rmi all
```

## 📈 Tips Deployment

1. **Ubah Port**: Edit `docker-compose.yml` untuk setiap mahasiswa
2. **Resource Limits**: Tambahkan limits di docker-compose jika perlu
3. **Environment**: Set `FLASK_ENV=production` untuk production
4. **Logging**: Volumes sudah disiapkan untuk logging
5. **Health Check**: Otomatis cek kesehatan aplikasi setiap 30 detik

## 🔒 Security Notes

- Aplikasi menggunakan User-Agent untuk menghindari blocking
- Timeout 3 detik untuk setiap request
- Max URLs dan depth dibatasi untuk mencegah overload
- Health check endpoint untuk monitoring

## 👥 Kontributor

Mata Kuliah: Pencarian & Penambangan Web

## 📄 Lisensi

Project ini dibuat untuk keperluan akademis.

---

**Note**: Pastikan untuk mengubah port di `docker-compose.yml` sebelum deploy jika ada multiple instance di server yang sama!

## 🆘 Troubleshooting

**Problem:** Port sudah digunakan  
**Solusi:** Ubah port di `docker-compose.yml` (misalnya 5001:5000)

**Problem:** Docker build gagal  
**Solusi:** Pastikan Docker Desktop running dan koneksi internet stabil

**Problem:** Aplikasi tidak bisa diakses  
**Solusi:** Cek dengan `docker-compose ps` apakah container running

**Problem:** Crawling lambat  
**Solusi:** Kurangi `max_urls` dan `max_depth` di `crawler.py`
