# Web Crawling & PageRank Analysis

Project mata kuliah Pencarian & Penambangan Web

## Fitur
- Web crawling dengan ekstraksi URL otomatis
- Visualisasi graph network interaktif
- Perhitungan PageRank algorithm
- Modern responsive UI

## Teknologi
- Python 3.x
- Flask (Web Framework)
- BeautifulSoup4 (Web Scraping)
- NetworkX (Graph & PageRank)
- Vis.js (Graph Visualization)

## Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Jalankan Aplikasi
```bash
python app.py
```

### 3. Buka Browser
```
http://localhost:5000
```

## Cara Penggunaan

1. Input URL website (contoh: wikipedia.org)
2. Klik "Start Crawling"
3. Tunggu proses selesai (2-4 menit)
4. Lihat visualisasi:
   - Graph network dengan nodes & edges
   - Statistics (Total URLs, Links)
   - Top 10 ranking berdasarkan PageRank

## Graph Controls

- **Zoom:** Scroll mouse
- **Pan:** Klik & drag
- **Select:** Klik node
- **Detail:** Hover pada node

## Konfigurasi

Edit `app.py` line 27-29:
```python
max_depth=2      # Kedalaman crawling (0-3)
max_urls=100     # Maksimal URLs (20-200)
timeout=3        # Timeout per request (detik)
```

**Recommended:**
- Laptop biasa: depth=1, urls=50
- Laptop bagus: depth=2, urls=100

## Alur Aplikasi (Flow)

### 1. Input & Validasi
```
User input URL → Validasi format → Tambah https:// jika perlu
```

### 2. Web Crawling (DFS Algorithm)
```
Start URL → Download HTML → Parse dengan BeautifulSoup
         → Ekstrak semua <a href="...">
         → Filter URL valid (http/https)
         → Simpan ke graph (adjacency list)
         → Recursive: crawl setiap link yang ditemukan
         → Stop jika: depth limit OR max URLs tercapai
```

### 3. Graph Building
```
Graph struktur: {
  "https://wikipedia.org": ["https://en.wikipedia.org", "https://commons.wikimedia.org"],
  "https://en.wikipedia.org": ["https://wikipedia.org"]
}

Representasi: Adjacency List (Dictionary of Sets)
```

### 4. PageRank Calculation
```
Graph → Convert to NetworkX DiGraph
      → Iterasi PageRank formula (max 100 iterasi)
      → Konvergensi nilai
      → Return score untuk setiap URL
```

### 5. Visualisasi
```
Data → Format nodes & edges untuk Vis.js
     → Vis.js render dengan force-directed layout
     → Physics simulation (repulsion, spring, gravity)
     → User dapat zoom, pan, klik node
```

### 6. Hasil
```
Display:
- Statistics (Total URLs, Total Links, Max Depth)
- Interactive graph network
- Top 10 ranking berdasarkan PageRank
```

---

## Penjelasan Istilah

### Statistics

**Total URLs**
- Jumlah halaman website yang berhasil dikunjungi/crawl
- Contoh: 85 URLs = sistem sudah mengunjungi 85 halaman web
- Setiap URL unik dihitung 1 kali (tidak ada duplikat)

**Total Links**
- Jumlah total koneksi/tautan yang ditemukan
- Contoh: 342 links = ada 342 link yang menghubungkan antar website
- 1 halaman bisa punya banyak outbound links ke halaman lain
- Formula: Sum of all edges in graph

**Max Depth**
- Kedalaman maksimal crawling dari starting URL
- Depth 0 = hanya halaman utama
- Depth 1 = halaman utama + semua link dari halaman utama
- Depth 2 = depth 1 + semua link dari halaman depth 1
- Contoh: Depth 2 berarti crawl 2 level dari starting point

### Graph Visualization

**Node (Titik)**
- Representasi 1 website/halaman
- Ukuran node = PageRank score (besar = penting)
- Warna = Tingkat kepentingan (pink = tinggi, abu = rendah)
- Label = Domain name

**Edge (Garis/Panah)**
- Representasi link dari website A ke website B
- Arah panah = arah link (A → B berarti A punya link ke B)
- Semakin banyak edges = semakin terhubung

**PageRank Score**
- Nilai 0.0 - 1.0 (semakin tinggi = semakin penting)
- Ditentukan oleh: jumlah inbound links & kualitas links
- Website dengan banyak inbound links dari website penting = score tinggi

---

## Algoritma PageRank

Formula:
```
PR(A) = (1-d) + d × Σ(PR(Ti)/C(Ti))
```

**Keterangan:**
- PR(A) = PageRank website A
- d = Damping factor (0.85) = probabilitas user klik link
- Ti = Website yang punya link ke A
- C(Ti) = Jumlah outbound links dari Ti

**Konsep:**
- Website dengan banyak inbound links = ranking tinggi
- Link dari website penting = nilai lebih tinggi
- Iteratif sampai konvergen (biasanya 50-100 iterasi)

**Analogi:**
Seperti voting: Jika banyak website "vote" (link) ke website A, maka A dianggap penting. Vote dari website terkenal nilainya lebih besar.

## Troubleshooting

**Problem:** Port 5000 sudah dipakai  
**Solusi:** Edit `app.py` → ganti `port=5000` jadi `port=5001`

**Problem:** Crawling lambat  
**Solusi:** Kurangi `max_urls` dan `max_depth`

**Problem:** Website gagal di-crawl  
**Solusi:** Gunakan wikipedia.org atau python.org

## Website Recommended untuk Demo
- wikipedia.org (terbaik)
- python.org
- github.com

## Struktur Project
```
PPW PROJECT/
├── app.py              # Flask server
├── crawler.py          # Crawler & PageRank
├── test_crawler.py     # Testing script
├── requirements.txt    # Dependencies
├── templates/
│   └── index.html      # Frontend
└── static/
    ├── style.css       # Styling
    └── script.js       # JavaScript
```
