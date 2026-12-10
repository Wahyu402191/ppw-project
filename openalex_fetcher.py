import requests
from collections import defaultdict

class OpenAlexFetcher:
    def __init__(self):
        self.base_url = "https://api.openalex.org"
        self.email = "user@example.com"  # Polite pool for faster access
        
    def search_papers(self, keyword, max_results=20):
        """Search papers by keyword from OpenAlex"""
        papers = []
        
        # Search works (papers)
        url = f"{self.base_url}/works"
        params = {
            'search': keyword,
            'filter': 'is_oa:true,cited_by_count:>5',  # Open access, cited at least 5 times
            'per_page': max_results,
            'mailto': self.email
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            works = data.get('results', [])
            
            for idx, work in enumerate(works, 1):
                paper_id = work.get('id', '').split('/')[-1] if work.get('id') else f"P{idx}"
                title = work.get('title', 'Unknown Title')
                year = work.get('publication_year')
                cited_by_count = work.get('cited_by_count', 0)
                
                # Get referenced works (references)
                referenced_works = work.get('referenced_works', [])
                ref_ids = [ref.split('/')[-1] for ref in referenced_works[:10]]  # Limit to 10 refs
                
                papers.append({
                    'id': paper_id,
                    'title': title,
                    'year': year,
                    'cited_by_count': cited_by_count,
                    'references': ref_ids,
                    'openalex_id': work.get('id', '')
                })
                
            return papers
            
        except Exception as e:
            print(f"Error fetching from OpenAlex: {str(e)}")
            return []
    
    def fetch_reference_details(self, ref_ids):
        """Fetch details for referenced works"""
        ref_details = {}
        
        if not ref_ids:
            return ref_details
        
        # Batch fetch references (max 50 at a time)
        batch_size = 50
        for i in range(0, len(ref_ids), batch_size):
            batch = ref_ids[i:i+batch_size]
            
            # Create filter for multiple IDs
            id_filter = '|'.join([f"openalex:{ref_id}" for ref_id in batch])
            
            url = f"{self.base_url}/works"
            params = {
                'filter': f"openalex_id:{id_filter}",
                'per_page': batch_size,
                'mailto': self.email
            }
            
            try:
                response = requests.get(url, params=params, timeout=10)
                response.raise_for_status()
                data = response.json()
                
                for work in data.get('results', []):
                    ref_id = work.get('id', '').split('/')[-1]
                    ref_details[ref_id] = {
                        'title': work.get('title', 'Unknown'),
                        'year': work.get('publication_year'),
                        'cited_by_count': work.get('cited_by_count', 0)
                    }
                    
            except Exception as e:
                print(f"Error fetching reference details: {str(e)}")
                continue
        
        return ref_details
    
    def prepare_graph_data(self, papers, ref_details):
        """Prepare data for graph visualization (like web crawler)"""
        nodes = []
        edges = []
        
        # Create nodes for papers
        for paper in papers:
            nodes.append({
                'id': paper['id'],
                'label': paper['title'][:50] + '...' if len(paper['title']) > 50 else paper['title'],
                'title': f"{paper['title']}\nYear: {paper['year']}\nCited by: {paper['cited_by_count']}",
                'type': 'paper',
                'year': paper['year'],
                'cited_by': paper['cited_by_count']
            })
        
        # Create nodes for references
        all_ref_ids = set()
        for paper in papers:
            all_ref_ids.update(paper['references'])
        
        for ref_id in all_ref_ids:
            if ref_id not in [p['id'] for p in papers]:
                ref_info = ref_details.get(ref_id, {})
                title = ref_info.get('title', f'Reference {ref_id}')
                year = ref_info.get('year', 'N/A')
                cited = ref_info.get('cited_by_count', 0)
                
                nodes.append({
                    'id': ref_id,
                    'label': title[:40] + '...' if len(title) > 40 else title,
                    'title': f"{title}\nYear: {year}\nCited by: {cited}",
                    'type': 'reference',
                    'year': year,
                    'cited_by': cited
                })
        
        # Create edges (paper → reference)
        edge_id = 0
        for paper in papers:
            for ref_id in paper['references']:
                edges.append({
                    'id': edge_id,
                    'from': paper['id'],
                    'to': ref_id
                })
                edge_id += 1
        
        return nodes, edges
