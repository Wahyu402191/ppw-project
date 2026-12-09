# ⚡ Quick Commands Cheatsheet

## 🚀 Deployment Commands

### Clone & Deploy
```bash
git clone https://github.com/Wahyu402191/ppw-project.git
cd ppw-project
docker-compose up -d
```

### Access Application
```
http://localhost:9030
```

---

## 🐳 Docker Commands

### Start
```bash
docker-compose up -d
```

### Stop
```bash
docker-compose down
```

### Restart
```bash
docker-compose restart
```

### View Logs
```bash
docker-compose logs -f
```

### Rebuild
```bash
docker-compose down
docker-compose build
docker-compose up -d
```

### Full Clean & Rebuild
```bash
docker-compose down -v --rmi all
docker-compose build
docker-compose up -d
```

---

## 📊 Monitoring Commands

### Check Container Status
```bash
docker-compose ps
docker ps
```

### Check Application Health
```bash
curl http://localhost:9030/health
```

### View Resource Usage
```bash
docker stats
```

### Check Port Usage
```bash
# Windows
netstat -an | findstr 9030

# Linux/Mac
lsof -i :9030
```

---

## 🔄 Git Commands

### Pull Latest Updates
```bash
git pull origin main
```

### View Status
```bash
git status
```

### View Commits
```bash
git log --oneline -10
```

### After Pulling Updates, Redeploy
```bash
git pull origin main
docker-compose down
docker-compose up -d --build
```

---

## 🛠️ Development Commands

### Run Without Docker
```bash
pip install -r requirements.txt
python app.py
```

### Run Tests
```bash
python test_crawler.py
```

### Check Python Version
```bash
python --version
```

---

## 📝 Useful Docker Compose Options

### Run in Foreground (see logs live)
```bash
docker-compose up
```

### Force Recreate Containers
```bash
docker-compose up -d --force-recreate
```

### Build Without Cache
```bash
docker-compose build --no-cache
```

### Scale Services (multiple instances)
```bash
docker-compose up -d --scale ppw-project=3
```

---

## 🔍 Debugging Commands

### Enter Container Shell
```bash
docker exec -it ppw-project-app /bin/bash
```

### View Container Logs (last 100 lines)
```bash
docker-compose logs --tail=100
```

### View Container Logs (specific service)
```bash
docker-compose logs ppw-project
```

### Inspect Container
```bash
docker inspect ppw-project-app
```

### Check Docker Networks
```bash
docker network ls
docker network inspect ppw-network
```

---

## 🎯 Quick Testing

### Test Web Crawler
1. Open: `http://localhost:9030`
2. Tab 1: "Web Crawler & PageRank"
3. Input URL: `wikipedia.org`
4. Click: "Start Crawling"
5. Wait 2-3 minutes
6. See results

### Test Journal Analysis
1. Open: `http://localhost:9030`
2. Tab 2: "Journal Co-Citation Analysis"
3. Click: "Load Sample Data"
4. Click: "Analyze Co-Citation"
5. See results instantly

---

## 🔧 Configuration Files

### Change Port
Edit `docker-compose.yml`:
```yaml
ports:
  - "9030:5000"  # Change 9030 to your port
```

### Change Container Name
Edit `docker-compose.yml`:
```yaml
container_name: ppw-project-app  # Change name
```

---

## 📦 Backup & Restore

### Backup
```bash
# Backup project files
tar -czf ppw-project-backup.tar.gz ppw-project/

# Backup Docker image
docker save -o ppw-project-image.tar ppw-project_ppw-project
```

### Restore
```bash
# Restore files
tar -xzf ppw-project-backup.tar.gz

# Restore Docker image
docker load -i ppw-project-image.tar
```

---

## 🚨 Emergency Commands

### Force Stop All Containers
```bash
docker stop $(docker ps -aq)
```

### Remove All Stopped Containers
```bash
docker container prune -f
```

### Free Up Disk Space
```bash
docker system prune -a --volumes
```

### Kill Specific Process on Port 9030 (if stuck)
```bash
# Windows
netstat -ano | findstr 9030
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:9030 | xargs kill -9
```

---

## 📊 One-Liner Commands

### Deploy Fresh
```bash
git clone https://github.com/Wahyu402191/ppw-project.git && cd ppw-project && docker-compose up -d
```

### Update & Redeploy
```bash
git pull && docker-compose down && docker-compose up -d --build
```

### Quick Restart
```bash
docker-compose restart && docker-compose logs -f
```

### Clean & Fresh Start
```bash
docker-compose down -v && docker-compose build --no-cache && docker-compose up -d
```

---

## 🎓 Repository Info

- **GitHub**: https://github.com/Wahyu402191/ppw-project.git
- **Port**: 9030
- **Container**: ppw-project-app
- **Network**: ppw-network

---

## 💡 Tips

1. Always use `-d` flag for background mode
2. Use `logs -f` to follow logs in real-time
3. Run `docker-compose ps` to check if container is running
4. Health check runs every 30 seconds automatically
5. Port 9030 must be available before starting

---

**Quick Access**: http://localhost:9030  
**Health Check**: http://localhost:9030/health  
**Repository**: https://github.com/Wahyu402191/ppw-project.git
