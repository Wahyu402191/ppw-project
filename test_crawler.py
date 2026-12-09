"""
File untuk testing crawler secara manual (tanpa web interface)
Gunakan ini untuk debug atau testing cepat
"""

from crawler import WebCrawler
import json

def test_crawler():
    """Test basic crawling functionality"""
    print("=" * 60)
    print("🧪 Testing Web Crawler")
    print("=" * 60)
    
    # URL untuk testing (gunakan website yang aman)
    test_url = "https://example.com"
    
    print(f"\n📍 Starting URL: {test_url}")
    print(f"⚙️  Config: max_depth=0, max_urls=10")
    print("\n🚀 Starting crawl...\n")
    
    # Inisialisasi crawler dengan parameter kecil untuk testing
    crawler = WebCrawler(
        max_depth=0,      # Hanya crawl halaman utama
        max_urls=10,      # Max 10 URLs
        timeout=5         # Timeout 5 detik
    )
    
    try:
        # Mulai crawling
        crawler.crawl(test_url)
        
        # Dapatkan hasil
        results = crawler.get_results()
        
        # Print hasil
        print("\n" + "=" * 60)
        print("📊 HASIL CRAWLING")
        print("=" * 60)
        
        print(f"\n✅ Total URLs dikunjungi: {results['stats']['total_urls']}")
        print(f"✅ Total Links ditemukan: {results['stats']['total_links']}")
        print(f"✅ Max Depth: {results['stats']['max_depth']}")
        
        print("\n" + "-" * 60)
        print("🏆 TOP 5 PAGES (PageRank)")
        print("-" * 60)
        
        for i, page in enumerate(results['top_pages'][:5], 1):
            print(f"\n#{i}")
            print(f"  Domain: {page['label']}")
            print(f"  URL: {page['id'][:80]}...")
            print(f"  PageRank: {page['pagerank']:.6f}")
        
        print("\n" + "=" * 60)
        print("✅ Testing selesai!")
        print("=" * 60)
        
        # Simpan hasil ke file JSON (optional)
        with open('test_results.json', 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
        
        print("\n💾 Hasil disimpan ke: test_results.json")
        
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_crawler()
