let network = null;
let journalNetwork = null;
let paperNetwork = null;
let currentJournals = [];
let currentPapers = [];
let showCitations = true;
let showCocitations = true;

// ============= TAB SWITCHING =============
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Add active to clicked button
    event.target.closest('.tab-btn').classList.add('active');
    
    // Hide errors when switching
    document.getElementById('errorSection').classList.add('hidden');
}

// ============= WEB CRAWLER FUNCTIONS =============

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


// ============= JOURNAL ANALYSIS FUNCTIONS (REMOVED - NOW USING OPENALEX) =============

function displayJournalResults(data) {
    // Display statistics with new metrics
    displayJournalStats(data.stats);
    
    // Display cluster analysis
    displayClusterAnalysis(data.cluster_summary);
    
    // Display graph
    displayJournalGraph(data.nodes, data.citation_edges, data.cocitation_edges);
    
    // Display top journals
    displayTopJournals(data.top_journals);
}

function displayJournalStats(stats) {
    document.getElementById('totalJournals').textContent = stats.total_journals;
    document.getElementById('totalCitations').textContent = stats.total_citations;
    document.getElementById('totalCocitations').textContent = stats.total_cocitations;
    document.getElementById('numClusters').textContent = stats.num_clusters;
    document.getElementById('modularity').textContent = stats.modularity.toFixed(3);
    document.getElementById('networkDensity').textContent = stats.network_density.toFixed(3);
    
    document.getElementById('journalStatsSection').classList.remove('hidden');
}

function displayClusterAnalysis(clusters) {
    const container = document.getElementById('clusterSummary');
    container.innerHTML = '';
    
    if (!clusters || clusters.length === 0) {
        container.innerHTML = '<p class="info-text">No cluster data available</p>';
        return;
    }
    
    clusters.forEach(cluster => {
        const clusterCard = document.createElement('div');
        clusterCard.className = 'cluster-card';
        
        const clusterHeader = document.createElement('div');
        clusterHeader.className = 'cluster-header';
        clusterHeader.innerHTML = `
            <span class="cluster-id">Cluster ${cluster.cluster_id}</span>
            <span class="cluster-size">${cluster.size} journals</span>
        `;
        
        const clusterBody = document.createElement('div');
        clusterBody.className = 'cluster-body';
        clusterBody.innerHTML = `
            <div class="cluster-metric">
                <span class="metric-label">Total Co-Citation:</span>
                <span class="metric-value">${cluster.total_cocitation}</span>
            </div>
            <div class="cluster-metric">
                <span class="metric-label">Avg. Citations:</span>
                <span class="metric-value">${cluster.avg_citations.toFixed(2)}</span>
            </div>
            <div class="cluster-members">
                <strong>Top Members:</strong>
                <ul>
                    ${cluster.top_members.map(m => `<li>${m}</li>`).join('')}
                </ul>
            </div>
        `;
        
        clusterCard.appendChild(clusterHeader);
        clusterCard.appendChild(clusterBody);
        container.appendChild(clusterCard);
    });
    
    document.getElementById('clusterSection').classList.remove('hidden');
}

function displayJournalGraph(nodes, citationEdges, cocitationEdges) {
    const container = document.getElementById('journalNetwork');
    
    // Prepare nodes with cluster-based colors
    const visNodes = nodes.map(node => ({
        id: node.id,
        label: node.label,
        value: node.value * 2,
        title: node.title, // Already formatted with cluster, betweenness, pagerank info
        shape: 'dot',
        color: getJournalNodeColor(node.cluster || 1, node.cocitation)
    }));
    
    // Prepare citation edges
    const visCitationEdges = citationEdges.map(edge => ({
        id: 'c_' + edge.id,
        from: edge.from,
        to: edge.to,
        arrows: { to: { enabled: true, scaleFactor: 0.8 } },
        color: { color: '#64748B', opacity: 0.5 },
        width: 2,
        smooth: { type: 'cubicBezier' },
        hidden: !showCitations
    }));
    
    // Prepare co-citation edges
    const visCocitationEdges = cocitationEdges.map(edge => ({
        id: 'co_' + edge.id,
        from: edge.from,
        to: edge.to,
        value: edge.value,
        title: edge.title,
        color: { color: '#10B981', opacity: 0.6 },
        width: Math.min(edge.value, 8),
        dashes: [5, 5],
        smooth: { type: 'continuous' },
        hidden: !showCocitations
    }));
    
    const data = {
        nodes: visNodes,
        edges: [...visCitationEdges, ...visCocitationEdges]
    };
    
    const options = {
        nodes: {
            font: {
                color: '#1F2937',
                size: 13,
                face: 'Inter, system-ui, sans-serif',
                bold: {
                    color: '#111827',
                    size: 14
                }
            },
            borderWidth: 2,
            borderWidthSelected: 3,
            shadow: {
                enabled: true,
                color: 'rgba(0,0,0,0.15)',
                size: 8,
                x: 2,
                y: 2
            },
            scaling: {
                min: 15,
                max: 60,
                label: {
                    enabled: true,
                    min: 12,
                    max: 16
                }
            }
        },
        edges: {
            smooth: {
                enabled: true,
                type: 'continuous',
                roundness: 0.5
            },
            selectionWidth: 3
        },
        physics: {
            enabled: true,
            forceAtlas2Based: {
                gravitationalConstant: -120,
                centralGravity: 0.015,
                springLength: 220,
                springConstant: 0.06,
                damping: 0.7,
                avoidOverlap: 0.9
            },
            solver: 'forceAtlas2Based',
            stabilization: {
                enabled: true,
                iterations: 400,
                updateInterval: 25,
                fit: true
            }
        },
        interaction: {
            hover: true,
            tooltipDelay: 80,
            navigationButtons: true,
            keyboard: true,
            multiselect: true
        },
        layout: {
            improvedLayout: true,
            clusterThreshold: 150
        }
    };
    
    journalNetwork = new vis.Network(container, data, options);
    
    journalNetwork.on('stabilizationIterationsDone', function() {
        journalNetwork.setOptions({ physics: { enabled: false } });
    });
    
    journalNetwork.on('click', function(params) {
        if (params.nodes.length > 0) {
            const nodeId = params.nodes[0];
            const node = nodes.find(n => n.id === nodeId);
            if (node) {
                console.log('Selected journal:', node);
                // Could add modal or side panel with detailed info
            }
        }
    });
    
    document.getElementById('journalGraphSection').classList.remove('hidden');
}

function getJournalNodeColor(cluster, cocitation) {
    // Cluster-based color palette (similar to teman but different shades)
    const clusterColors = [
        { bg: '#3B82F6', border: '#1E40AF' },  // Blue
        { bg: '#10B981', border: '#047857' },  // Green
        { bg: '#F59E0B', border: '#D97706' },  // Orange
        { bg: '#8B5CF6', border: '#6D28D9' },  // Purple
        { bg: '#EF4444', border: '#B91C1C' },  // Red
        { bg: '#14B8A6', border: '#0F766E' },  // Teal
        { bg: '#F97316', border: '#C2410C' },  // Deep Orange
        { bg: '#EC4899', border: '#BE185D' },  // Pink
        { bg: '#6366F1', border: '#4338CA' },  // Indigo
        { bg: '#84CC16', border: '#4D7C0F' },  // Lime
    ];
    
    const colorIndex = (cluster - 1) % clusterColors.length;
    const color = clusterColors[colorIndex];
    
    // Intensity based on co-citation score
    const alpha = Math.min(1, 0.6 + (cocitation / 50) * 0.4);
    
    return {
        background: color.bg,
        border: color.border,
        highlight: { background: color.border, border: color.bg }
    };
}

function displayTopJournals(topJournals) {
    const container = document.getElementById('topJournals');
    container.innerHTML = '';
    
    topJournals.forEach((journal, index) => {
        const item = document.createElement('div');
        item.className = 'page-item';
        
        const rank = document.createElement('div');
        rank.className = 'page-rank';
        rank.textContent = `#${index + 1}`;
        
        const info = document.createElement('div');
        info.className = 'page-info';
        
        const title = document.createElement('div');
        title.className = 'page-domain';
        title.textContent = journal.label;
        
        const id = document.createElement('div');
        id.className = 'page-url';
        id.textContent = `ID: ${journal.id} | Citations: ${journal.citations}`;
        
        info.appendChild(title);
        info.appendChild(id);
        
        const score = document.createElement('div');
        score.className = 'page-score';
        score.textContent = `Co-Citation: ${journal.cocitation}`;
        
        item.appendChild(rank);
        item.appendChild(info);
        item.appendChild(score);
        
        container.appendChild(item);
    });
    
    document.getElementById('journalResultsSection').classList.remove('hidden');
}

function toggleEdgeType(type) {
    if (type === 'citation') {
        showCitations = !showCitations;
        document.getElementById('citationBtn').classList.toggle('active');
    } else {
        showCocitations = !showCocitations;
        document.getElementById('cocitationBtn').classList.toggle('active');
    }
    
    if (journalNetwork) {
        const edges = journalNetwork.body.data.edges;
        edges.forEach(edge => {
            if (edge.id.toString().startsWith('c_')) {
                journalNetwork.body.data.edges.update({
                    id: edge.id,
                    hidden: !showCitations
                });
            } else if (edge.id.toString().startsWith('co_')) {
                journalNetwork.body.data.edges.update({
                    id: edge.id,
                    hidden: !showCocitations
                });
            }
        });
    }
}

function showJournalStatus(message) {
    document.getElementById('journalStatusText').textContent = message;
    document.getElementById('journalStatusSection').classList.remove('hidden');
    document.getElementById('journalProgressFill').style.width = '70%';
}

function hideJournalStatus() {
    document.getElementById('journalStatusSection').classList.add('hidden');
}

function hideAllJournal() {
    document.getElementById('journalStatusSection').classList.add('hidden');
    document.getElementById('journalStatsSection').classList.add('hidden');
    document.getElementById('journalGraphSection').classList.add('hidden');
    document.getElementById('clusterSection').classList.add('hidden');
    document.getElementById('journalResultsSection').classList.add('hidden');
}

function disableAnalyzeButton(disabled) {
    const btn = document.getElementById('analyzeBtn');
    const btnText = document.getElementById('analyzeBtnText');
    const btnLoader = document.getElementById('analyzeBtnLoader');
    
    btn.disabled = disabled;
    
    if (disabled) {
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
    } else {
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}


// ============= OPENALEX PAPER FETCHING =============

async function fetchPapers() {
    const keyword = document.getElementById('keywordInput').value.trim();
    const maxResults = parseInt(document.getElementById('maxResults').value) || 15;
    
    if (!keyword) {
        showError('Please enter a keyword!');
        return;
    }
    
    // Reset displays
    hideAllPapers();
    showFetchStatus('Connecting to OpenAlex API...');
    disableFetchButton(true);
    
    try {
        const response = await fetch('/fetch-papers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                keyword: keyword,
                max_results: maxResults
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to fetch papers');
        }
        
        const data = await response.json();
        currentPapers = data.papers;
        
        showFetchStatus('Papers fetched! Building graph...');
        
        // Display paper stats
        displayPaperStats(data.stats);
        
        // Display citation graph
        displayPaperGraph(data.nodes, data.edges);
        
        // Show analyze button
        document.getElementById('analyzeSection').classList.remove('hidden');
        
        setTimeout(() => {
            hideFetchStatus();
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message);
    } finally {
        disableFetchButton(false);
    }
}

function displayPaperStats(stats) {
    document.getElementById('totalPapers').textContent = stats.total_papers;
    document.getElementById('totalReferences').textContent = stats.total_references;
    document.getElementById('totalConnections').textContent = stats.total_edges;
    
    document.getElementById('paperStatsSection').classList.remove('hidden');
}

function displayPaperGraph(nodes, edges) {
    const container = document.getElementById('paperNetwork');
    
    // Prepare nodes with different colors for papers vs references
    const visNodes = nodes.map(node => {
        const isPaper = node.type === 'paper';
        return {
            id: node.id,
            label: node.label,
            title: node.title,
            shape: 'dot',
            size: isPaper ? 25 : 15,
            color: {
                background: isPaper ? '#3B82F6' : '#94A3B8',
                border: isPaper ? '#1E40AF' : '#64748B',
                highlight: {
                    background: isPaper ? '#60A5FA' : '#CBD5E1',
                    border: isPaper ? '#3B82F6' : '#94A3B8'
                }
            },
            font: {
                color: '#1F2937',
                size: isPaper ? 14 : 12
            }
        };
    });
    
    // Prepare edges
    const visEdges = edges.map(edge => ({
        id: edge.id,
        from: edge.from,
        to: edge.to,
        arrows: { to: { enabled: true, scaleFactor: 0.7 } },
        color: { color: '#64748B', opacity: 0.5 },
        width: 2,
        smooth: { type: 'cubicBezier' }
    }));
    
    const data = {
        nodes: visNodes,
        edges: visEdges
    };
    
    const options = {
        nodes: {
            font: {
                face: 'Inter, system-ui, sans-serif'
            },
            borderWidth: 2,
            shadow: {
                enabled: true,
                color: 'rgba(0,0,0,0.15)',
                size: 8,
                x: 2,
                y: 2
            }
        },
        edges: {
            smooth: {
                enabled: true,
                type: 'cubicBezier',
                roundness: 0.5
            }
        },
        physics: {
            enabled: true,
            forceAtlas2Based: {
                gravitationalConstant: -80,
                centralGravity: 0.015,
                springLength: 180,
                springConstant: 0.05,
                damping: 0.6,
                avoidOverlap: 0.8
            },
            solver: 'forceAtlas2Based',
            stabilization: {
                enabled: true,
                iterations: 300,
                updateInterval: 25
            }
        },
        interaction: {
            hover: true,
            tooltipDelay: 100,
            navigationButtons: true,
            keyboard: true
        }
    };
    
    paperNetwork = new vis.Network(container, data, options);
    
    paperNetwork.on('stabilizationIterationsDone', function() {
        paperNetwork.setOptions({ physics: { enabled: false } });
    });
    
    document.getElementById('paperGraphSection').classList.remove('hidden');
}

async function analyzeFetchedPapers() {
    if (!currentPapers || currentPapers.length === 0) {
        showError('No papers to analyze. Please fetch papers first!');
        return;
    }
    
    // Convert papers to journal format
    const journals = currentPapers.map(paper => ({
        id: paper.id,
        title: paper.title,
        references: paper.references
    }));
    
    // Hide paper graph, show analysis
    document.getElementById('analyzeSection').classList.add('hidden');
    showJournalStatus('Analyzing co-citation patterns...');
    disableAnalyzeButton(true);
    
    try {
        const response = await fetch('/analyze-journals', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ journals: journals })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Analysis failed');
        }
        
        const data = await response.json();
        
        showJournalStatus('Analysis complete!');
        
        // Display results
        displayJournalResults(data);
        
        setTimeout(() => {
            hideJournalStatus();
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        showError(error.message);
    } finally {
        disableAnalyzeButton(false);
    }
}

function showFetchStatus(message) {
    document.getElementById('fetchStatusText').textContent = message;
    document.getElementById('fetchStatusSection').classList.remove('hidden');
    document.getElementById('fetchProgressFill').style.width = '70%';
}

function hideFetchStatus() {
    document.getElementById('fetchStatusSection').classList.add('hidden');
}

function hideAllPapers() {
    document.getElementById('fetchStatusSection').classList.add('hidden');
    document.getElementById('paperStatsSection').classList.add('hidden');
    document.getElementById('paperGraphSection').classList.add('hidden');
    document.getElementById('analyzeSection').classList.add('hidden');
    document.getElementById('journalStatsSection').classList.add('hidden');
    document.getElementById('journalGraphSection').classList.add('hidden');
    document.getElementById('clusterSection').classList.add('hidden');
    document.getElementById('journalResultsSection').classList.add('hidden');
}

function disableFetchButton(disabled) {
    const btn = document.getElementById('fetchBtn');
    const btnText = document.getElementById('fetchBtnText');
    const btnLoader = document.getElementById('fetchBtnLoader');
    
    btn.disabled = disabled;
    
    if (disabled) {
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
    } else {
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}

// Event listener for Enter key on keyword input
document.getElementById('keywordInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        fetchPapers();
    }
});
