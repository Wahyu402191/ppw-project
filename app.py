from flask import Flask, render_template, request, jsonify
from crawler import WebCrawler
from journal_analyzer import JournalAnalyzer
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
            max_depth=2,      # Depth 2 untuk koneksi lebih baik
            max_urls=100,     # Max 100 URLs untuk graph lebih dense
            timeout=3         # Timeout 3 detik untuk lebih cepat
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
