# Web Analysis & Bibliometric System

Aplikasi web untuk analisis website crawling dengan PageRank dan analisis ko-sitasi jurnal ilmiah.

## Fitur

### 1. Web Crawler & PageRank
Melakukan crawling website untuk menganalisis struktur link dan menghitung PageRank dari setiap halaman.

**Alur:**
- Input URL website
- Sistem crawl hingga depth 2 (max 100 URLs)
- Ekstrak link antar halaman
- Hitung PageRank menggunakan NetworkX
- Visualisasi graph interaktif
- Tampilkan top 10 website berdasarkan PageRank

### 2. Journal Co-Citation Analysis
Menganalisis pola ko-sitasi antar jurnal untuk menemukan hubungan dan cluster dalam literatur ilmiah.

**Alur:**
- Input data jurnal dan referensinya (JSON format)
- Hitung citation dan co-citation matrix
- Clustering menggunakan Louvain algorithm
- Hitung centrality metrics (Betweenness, PageRank, Degree)
- Visualisasi network dengan cluster colors
- Analisis cluster dan ranking jurnal

## Kebutuhan Sistem

- Python 3.11+
- Docker & Docker Compose (untuk deployment)
- Browser modern (Chrome, Firefox)

## Dependencies

```
Flask>=3.0.0
requests>=2.31.0
beautifulsoup4>=4.12.0
lxml>=4.9.0
networkx>=3.2.0
numpy>=1.24.0
gunicorn>=21.2.0
```

## Cara Menjalankan

### Dengan Docker
```bash
docker-compose up -d
```
Akses: http://localhost:9030

### Tanpa Docker
```bash
pip install -r requirements.txt
python app.py
```
Akses: http://localhost:5000

## Struktur Project

```
├── app.py                  # Main Flask application
├── crawler.py              # Web crawler & PageRank
├── journal_analyzer.py     # Journal co-citation analyzer
├── requirements.txt        # Python dependencies
├── Dockerfile             
├── docker-compose.yml      # Port 9030
├── templates/
│   └── index.html         
├── static/
│   ├── style.css          
│   └── script.js          
└── README.md
```

## Format Input Jurnal

```json
[
  {
    "id": "J1",
    "title": "Machine Learning in Healthcare",
    "references": ["J5", "J6", "J7"]
  },
  {
    "id": "J2",
    "title": "Deep Learning Applications",
    "references": ["J5", "J6", "J8"]
  }
]
```

**Field:**
- `id`: Identifier unik jurnal
- `title`: Judul jurnal
- `references`: Array ID jurnal yang dikutip

## Teknologi

- **Backend**: Flask
- **Graph Analysis**: NetworkX
- **Web Scraping**: BeautifulSoup
- **Visualization**: Vis.js
- **Clustering**: Louvain Algorithm
- **Deployment**: Docker

## Port Configuration

- Development: 5000
- Production (Docker): 9030

## Repository

https://github.com/Wahyu402191/ppw-project.git
