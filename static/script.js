let network = null;

// Fungsi untuk memulai crawling
async function startCrawl() {
    const urlInput = document.getElementById('urlInput');
    const url = urlInput.value.trim();
    
    if (!url) {
        showError('Silakan masukkan URL website!');
        return;
    }
    
    // Reset tampilan
    hideAll();
    showStatus('Memulai crawling...');
    disableButton(true);
    
    try {
        // Kirim request ke backend
        const response = await fetch('/crawl', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ url: url })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Terjadi kesalahan saat crawling');
        }
        
        const data = await response.json();
        
        // Update status
        showStatus('Crawling selesai! Memproses data...');
        
        // Tampilkan hasil
        displayResults(data);
        
        // Sembunyikan status
        setTimeout(() => {
            hideStatus();
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message);
    } finally {
        disableButton(false);
    }
}

// Fungsi untuk menampilkan hasil
function displayResults(data) {
    // Tampilkan statistik
    displayStats(data.stats);
    
    // Tampilkan graph
    displayGraph(data.nodes, data.edges);
    
    // Tampilkan top pages
    displayTopPages(data.top_pages);
}

// Fungsi untuk menampilkan statistik
function displayStats(stats) {
    document.getElementById('totalUrls').textContent = stats.total_urls;
    document.getElementById('totalLinks').textContent = stats.total_links;
    document.getElementById('maxDepth').textContent = stats.max_depth;
    
    document.getElementById('statsSection').classList.remove('hidden');
}

// Fungsi untuk menampilkan graph
function displayGraph(nodes, edges) {
    const container = document.getElementById('network');
    
    // Siapkan data untuk Vis.js
    const data = {
        nodes: nodes.map(node => ({
            id: node.id,
            label: node.label,
            value: node.value * 1.5,  // Scale lebih besar untuk visibility
            title: node.title,
            shape: 'dot',
            color: getNodeColor(node.pagerank)
        })),
        edges: edges.map(edge => ({
            from: edge.from,
            to: edge.to,
            arrows: { to: { enabled: true, scaleFactor: 0.5 } },
            color: { color: 'rgba(255, 255, 255, 0.3)' },
            smooth: { type: 'continuous', roundness: 0.5 }
        }))
    };
    
    // Opsi visualisasi
    const options = {
        nodes: {
            font: {
                color: '#ffffff',
                size: 14,
                face: 'Arial'
            },
            borderWidth: 2,
            borderWidthSelected: 4,
            scaling: {
                min: 10,
                max: 50
            }
        },
        edges: {
            width: 1,
            selectionWidth: 3,
            color: {
                color: 'rgba(255, 255, 255, 0.3)',
                highlight: 'rgba(102, 126, 234, 0.8)'
            },
            smooth: {
                type: 'continuous',
                roundness: 0.5
            }
        },
        physics: {
            enabled: true,
            forceAtlas2Based: {
                gravitationalConstant: -80,
                centralGravity: 0.02,
                springLength: 150,
                springConstant: 0.05,
                damping: 0.5,
                avoidOverlap: 0.8
            },
            maxVelocity: 50,
            solver: 'forceAtlas2Based',
            stabilization: {
                enabled: true,
                iterations: 200,
                updateInterval: 25,
                fit: true
            }
        },
        interaction: {
            hover: true,
            tooltipDelay: 100,
            navigationButtons: true,
            keyboard: true,
            zoomView: true,
            dragView: true
        }
    };
    
    // Buat network
    network = new vis.Network(container, data, options);
    
    // Event listener
    network.on('stabilizationIterationsDone', function() {
        network.setOptions({ physics: false });
    });
    
    network.on('click', function(params) {
        if (params.nodes.length > 0) {
            const nodeId = params.nodes[0];
            console.log('Clicked node:', nodeId);
        }
    });
    
    // Tampilkan section
    document.getElementById('graphSection').classList.remove('hidden');
}

// Fungsi untuk mendapatkan warna node berdasarkan PageRank
function getNodeColor(pagerank) {
    // Gradient warna berdasarkan PageRank - seperti gambar (pink, cyan, small dots)
    if (pagerank > 0.03) {
        return {
            background: '#ff6b9d',
            border: '#ff1f66',
            highlight: { background: '#ff8eb3', border: '#ff6b9d' }
        };
    } else if (pagerank > 0.015) {
        return {
            background: '#00d9ff',
            border: '#00a3cc',
            highlight: { background: '#33e0ff', border: '#00d9ff' }
        };
    } else if (pagerank > 0.008) {
        return {
            background: '#38b2ac',
            border: '#2c7a7b',
            highlight: { background: '#4fd1c5', border: '#38b2ac' }
        };
    } else if (pagerank > 0.004) {
        return {
            background: '#667eea',
            border: '#4c5fc4',
            highlight: { background: '#8699ff', border: '#667eea' }
        };
    } else {
        return {
            background: 'rgba(150, 150, 150, 0.6)',
            border: 'rgba(100, 100, 100, 0.8)',
            highlight: { background: 'rgba(180, 180, 180, 0.8)', border: 'rgba(150, 150, 150, 0.8)' }
        };
    }
}

// Fungsi untuk menampilkan top pages
function displayTopPages(topPages) {
    const container = document.getElementById('topPages');
    container.innerHTML = '';
    
    topPages.forEach((page, index) => {
        const pageItem = document.createElement('div');
        pageItem.className = 'page-item';
        
        const rank = document.createElement('div');
        rank.className = 'page-rank';
        rank.textContent = `#${index + 1}`;
        
        const info = document.createElement('div');
        info.className = 'page-info';
        
        const domain = document.createElement('div');
        domain.className = 'page-domain';
        domain.textContent = page.label;
        
        const url = document.createElement('div');
        url.className = 'page-url';
        url.textContent = page.id;
        
        info.appendChild(domain);
        info.appendChild(url);
        
        const score = document.createElement('div');
        score.className = 'page-score';
        score.textContent = `PageRank: ${page.pagerank.toFixed(6)}`;
        
        pageItem.appendChild(rank);
        pageItem.appendChild(info);
        pageItem.appendChild(score);
        
        container.appendChild(pageItem);
    });
    
    document.getElementById('resultsSection').classList.remove('hidden');
}

// Fungsi utilitas
function showStatus(message) {
    document.getElementById('statusText').textContent = message;
    document.getElementById('statusSection').classList.remove('hidden');
    document.getElementById('progressFill').style.width = '70%';
}

function hideStatus() {
    document.getElementById('statusSection').classList.add('hidden');
}

function showError(message) {
    document.getElementById('errorText').textContent = message;
    document.getElementById('errorSection').classList.remove('hidden');
    setTimeout(() => {
        document.getElementById('errorSection').classList.add('hidden');
    }, 5000);
}

function hideAll() {
    document.getElementById('statusSection').classList.add('hidden');
    document.getElementById('statsSection').classList.add('hidden');
    document.getElementById('graphSection').classList.add('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('errorSection').classList.add('hidden');
}

function disableButton(disabled) {
    const btn = document.getElementById('crawlBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');
    
    btn.disabled = disabled;
    
    if (disabled) {
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
    } else {
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}

// Event listener untuk Enter key
document.getElementById('urlInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        startCrawl();
    }
});
