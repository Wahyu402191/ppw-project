
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse
import time
from collections import defaultdict
import networkx as nx

class WebCrawler:
    def __init__(self, max_depth=2, max_urls=100, timeout=3):
        self.max_depth = max_depth
        self.max_urls = max_urls
        self.timeout = timeout
        self.visited = set()
        self.graph = defaultdict(set)
        self.urls_info = {}
        
        # User agent untuk menghindari blocking
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    
    def is_valid_url(self, url):
        """Cek apakah URL valid"""
        try:
            parsed = urlparse(url)
            return bool(parsed.netloc) and bool(parsed.scheme)
        except:
            return False
    
    def get_domain(self, url):
        """Ambil domain dari URL"""
        try:
            parsed = urlparse(url)
            return parsed.netloc
        except:
            return url
    
    def extract_links(self, url, html):
        """Ekstrak semua link dari halaman"""
        soup = BeautifulSoup(html, 'lxml')
        links = set()
        
        # Ekstrak dari tag <a>
        for link in soup.find_all('a', href=True):
            href = link['href']
            full_url = urljoin(url, href)
            
            # Filter hanya http/https
            if self.is_valid_url(full_url) and full_url.startswith('http'):
                links.add(full_url)
        
        return links
    
    def crawl_page(self, url):
        """Crawl satu halaman"""
        try:
            print(f"Crawling: {url}")
            response = requests.get(url, headers=self.headers, timeout=self.timeout)
            
            if response.status_code == 200:
                return response.text
        except Exception as e:
            print(f"Error crawling {url}: {str(e)}")
        
        return None
    
    def crawl(self, start_url, current_depth=0):
        """Crawl secara rekursif dengan batasan depth"""
        if current_depth > self.max_depth or len(self.visited) >= self.max_urls:
            return
        
        if start_url in self.visited:
            return
        
        self.visited.add(start_url)
        html = self.crawl_page(start_url)
        
        if html is None:
            return
        
        # Simpan info URL
        domain = self.get_domain(start_url)
        self.urls_info[start_url] = {
            'domain': domain,
            'depth': current_depth
        }
        
        # Ekstrak links
        links = self.extract_links(start_url, html)
        
        # Simpan ke graph
        for link in links:
            if len(self.visited) >= self.max_urls:
                break
            
            self.graph[start_url].add(link)
            
            # Crawl link berikutnya
            if current_depth < self.max_depth:
                time.sleep(0.2)  # Delay lebih pendek untuk lebih cepat
                self.crawl(link, current_depth + 1)
    
    def calculate_pagerank(self, damping=0.85, max_iterations=100):
        """Hitung PageRank menggunakan NetworkX"""
        # Buat directed graph
        G = nx.DiGraph()
        
        # Tambahkan edges
        for source, targets in self.graph.items():
            for target in targets:
                G.add_edge(source, target)
        
        # Hitung PageRank
        try:
            pagerank = nx.pagerank(G, alpha=damping, max_iter=max_iterations)
            return pagerank
        except:
            # Jika gagal, return empty dict
            return {}
    
    def get_results(self):
        """Dapatkan hasil crawling dan PageRank"""
        pagerank = self.calculate_pagerank()
        
        # Format hasil
        nodes = []
        edges = []
        
        # Buat nodes dengan PageRank
        for url in self.visited:
            pr_score = pagerank.get(url, 0)
            domain = self.urls_info.get(url, {}).get('domain', url)
            
            nodes.append({
                'id': url,
                'label': domain,
                'value': pr_score * 100,  # Scale untuk visualisasi
                'title': f"{domain}\nPageRank: {pr_score:.6f}",
                'pagerank': pr_score
            })
        
        # Buat edges
        edge_id = 0
        for source, targets in self.graph.items():
            for target in targets:
                edges.append({
                    'id': edge_id,
                    'from': source,
                    'to': target
                })
                edge_id += 1
        
        # Sort nodes berdasarkan PageRank
        nodes_sorted = sorted(nodes, key=lambda x: x['pagerank'], reverse=True)
        
        return {
            'nodes': nodes,
            'edges': edges,
            'top_pages': nodes_sorted[:10],  # Top 10 pages
            'stats': {
                'total_urls': len(self.visited),
                'total_links': sum(len(targets) for targets in self.graph.values()),
                'max_depth': self.max_depth
            }
        }
