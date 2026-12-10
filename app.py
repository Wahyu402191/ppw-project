from flask import Flask, render_template, request, jsonify
from crawler import WebCrawler
from journal_analyzer import JournalAnalyzer
from openalex_fetcher import OpenAlexFetcher
import json

app = Flask(__name__)

@app.route('/')
def index():
    """Halaman utama"""
    return render_template('index.html')

@app.route('/crawl', methods=['POST'])
def crawl():
    """Endpoint untuk memulai crawling"""
    try:
        data = request.get_json()
        start_url = data.get('url', '')
        
        if not start_url:
            return jsonify({'error': 'URL tidak boleh kosong'}), 400
        
        # Validasi URL
        if not start_url.startswith('http'):
            start_url = 'https://' + start_url
        
        # Inisialisasi crawler dengan parameter aman
        crawler = WebCrawler(
            max_depth=2,
            max_urls=100,
            timeout=3
        )
        
        # Mulai crawling
        print(f"Starting crawl from: {start_url}")
        crawler.crawl(start_url)
        
        # Dapatkan hasil
        results = crawler.get_results()
        
        return jsonify(results)
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/fetch-papers', methods=['POST'])
def fetch_papers():
    """Endpoint untuk fetch papers dari OpenAlex"""
    try:
        data = request.get_json()
        keyword = data.get('keyword', '')
        max_results = data.get('max_results', 20)
        
        if not keyword:
            return jsonify({'error': 'Keyword tidak boleh kosong'}), 400
        
        # Fetch dari OpenAlex
        fetcher = OpenAlexFetcher()
        papers = fetcher.search_papers(keyword, max_results)
        
        if not papers:
            return jsonify({'error': 'Tidak ada paper ditemukan'}), 404
        
        # Get all reference IDs
        all_ref_ids = set()
        for paper in papers:
            all_ref_ids.update(paper['references'])
        
        # Fetch reference details
        ref_details = fetcher.fetch_reference_details(list(all_ref_ids))
        
        # Prepare graph data
        nodes, edges = fetcher.prepare_graph_data(papers, ref_details)
        
        return jsonify({
            'papers': papers,
            'nodes': nodes,
            'edges': edges,
            'stats': {
                'total_papers': len(papers),
                'total_references': len(all_ref_ids),
                'total_edges': len(edges)
            }
        })
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/analyze-journals', methods=['POST'])
def analyze_journals():
    """Endpoint untuk analisis ko-sitasi jurnal"""
    try:
        data = request.get_json()
        journals_data = data.get('journals', [])
        
        if not journals_data:
            return jsonify({'error': 'Data jurnal tidak boleh kosong'}), 400
        
        # Inisialisasi analyzer
        analyzer = JournalAnalyzer()
        
        # Tambahkan data jurnal
        for journal in journals_data:
            journal_id = journal.get('id')
            title = journal.get('title')
            references = journal.get('references', [])
            
            if journal_id and title:
                analyzer.add_journal(journal_id, title, references)
        
        # Hitung ko-sitasi
        results = analyzer.analyze()
        
        return jsonify(results)
    
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    print("=" * 50)
    print("Web Analysis & Journal Co-Citation System")
    print("=" * 50)
    print("Server running on http://localhost:5000")
    print("=" * 50)
    app.run(debug=False, host='0.0.0.0', port=5000, threaded=True)
