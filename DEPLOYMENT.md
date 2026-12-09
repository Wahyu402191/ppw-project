# 🚀 Panduan Deployment

## Informasi Project
- **Repository**: https://github.com/Wahyu402191/ppw-project.git
- **Port**: 9030
- **Tech Stack**: Flask + Docker

## 📋 Quick Start

### 1. Clone Repository
```bash
git clone https://github.com/Wahyu402191/ppw-project.git
cd ppw-project
```

### 2. Build & Run dengan Docker
```bash
# Build Docker image
docker-compose build

# Jalankan container
docker-compose up -d

# Cek status
docker-compose ps
```

### 3. Akses Aplikasi
```
http://localhost:9030
```

Atau jika di server:
```
http://server-ip:9030
```

## 🔍 Monitoring

### Lihat Logs
```bash
docker-compose logs -f
```

### Cek Container Status
```bash
docker-compose ps
docker ps
```

### Stop Aplikasi
```bash
docker-compose down
```

### Restart Aplikasi
```bash
docker-compose restart
```

## 🛠️ Troubleshooting

### Port 9030 sudah digunakan?
Edit `docker-compose.yml`:
```yaml
ports:
  - "9031:5000"  # Ganti 9030 ke port lain
```

### Container tidak jalan?
```bash
# Cek logs untuk error
docker-compose logs

# Rebuild dan restart
docker-compose down
docker-compose up -d --build
```

### Update code dari GitHub?
```bash
# Pull update terbaru
git pull origin main

# Rebuild dan restart
docker-compose down
docker-compose up -d --build
```

## 📊 Health Check

Aplikasi memiliki health check endpoint:
```bash
curl http://localhost:9030/health
```

Response sukses:
```json
{"status": "ok"}
```

## 🎯 Fitur Aplikasi

### 1. Web Crawler & PageRank
- Akses tab pertama
- Input URL website
- Lihat visualisasi graph dan ranking

### 2. Journal Co-Citation Analysis
- Akses tab kedua  
- Input data jurnal (JSON atau manual)
- Klik "Load Sample Data" untuk contoh
- Lihat analisis ko-sitasi

## 📦 Structure Files

```
ppw-project/
├── Dockerfile              ← Docker image configuration
├── docker-compose.yml      ← Docker compose (port 9030)
├── requirements.txt        ← Python dependencies
├── app.py                  ← Main application
├── crawler.py              ← Web crawler
├── journal_analyzer.py     ← Journal analyzer
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── script.js
```

## 🌐 Deploy ke Server

### Via Git
```bash
# Di server
git clone https://github.com/Wahyu402191/ppw-project.git
cd ppw-project
docker-compose up -d
```

### Via File Transfer
1. Upload semua file ke server
2. Jalankan:
```bash
cd ppw-project
docker-compose up -d
```

## 🔒 Production Tips

1. **Gunakan reverse proxy** (nginx) untuk HTTPS
2. **Set environment** production di docker-compose
3. **Monitor logs** secara berkala
4. **Backup** data jika diperlukan
5. **Resource limits** di docker-compose jika perlu

## 📞 Support

Jika ada masalah, cek:
1. Docker logs: `docker-compose logs`
2. Container status: `docker-compose ps`
3. Port availability: `netstat -an | findstr 9030`

---

**Repository**: https://github.com/Wahyu402191/ppw-project.git  
**Port**: 9030
