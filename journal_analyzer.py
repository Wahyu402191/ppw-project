import networkx as nx
from collections import defaultdict
import numpy as np

class JournalAnalyzer:
    def __init__(self):
        self.journals = {}
        self.citation_graph = nx.DiGraph()
        self.cocitation_matrix = defaultdict(lambda: defaultdict(int))
        
    def add_journal(self, journal_id, title, references):
        """Tambahkan jurnal dan referensinya"""
        self.journals[journal_id] = {
            'id': journal_id,
            'title': title,
            'references': references
        }
        
        # Tambahkan ke graph
        self.citation_graph.add_node(journal_id, title=title)
        
        # Tambahkan edges untuk setiap referensi
        for ref in references:
            self.citation_graph.add_edge(journal_id, ref)
    
    def calculate_cocitation(self):
        """Hitung ko-sitasi antara jurnal"""
        # Reset matrix
        self.cocitation_matrix = defaultdict(lambda: defaultdict(int))
        
        # Untuk setiap jurnal, cek pasangan referensi yang dikutip bersama
        for journal_id, journal_data in self.journals.items():
            references = journal_data['references']
            
            # Hitung ko-sitasi untuk setiap pasangan referensi
            for i, ref1 in enumerate(references):
                for ref2 in references[i+1:]:
                    # Increment ko-sitasi untuk kedua arah
                    self.cocitation_matrix[ref1][ref2] += 1
                    self.cocitation_matrix[ref2][ref1] += 1
        
        return self.cocitation_matrix
    
    def get_cocitation_scores(self):
        """Dapatkan skor ko-sitasi untuk setiap jurnal"""
        cocitation_scores = defaultdict(int)
        
        # Jumlahkan total ko-sitasi untuk setiap jurnal
        for journal1, citations in self.cocitation_matrix.items():
            for journal2, count in citations.items():
                cocitation_scores[journal1] += count
        
        # Sort berdasarkan skor
        sorted_scores = sorted(
            cocitation_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        return sorted_scores
    
    def get_citation_counts(self):
        """Hitung jumlah sitasi untuk setiap jurnal"""
        citation_counts = defaultdict(int)
        
        for journal_id, journal_data in self.journals.items():
            # Hitung berapa kali jurnal ini mengutip
            citation_counts[journal_id] += len(journal_data['references'])
            
            # Hitung berapa kali jurnal ini dikutip
            for ref in journal_data['references']:
                citation_counts[ref] += 1
        
        return citation_counts
    
    def analyze(self):
        """Analisis lengkap jurnal dan ko-sitasi"""
        # Hitung ko-sitasi
        self.calculate_cocitation()
        
        # Dapatkan skor ko-sitasi
        cocitation_scores = self.get_cocitation_scores()
        
        # Dapatkan jumlah sitasi
        citation_counts = self.get_citation_counts()
        
        # Siapkan data untuk visualisasi graph
        nodes = []
        edges = []
        
        # Buat nodes
        all_journals = set(self.journals.keys())
        for journal_id in self.citation_graph.nodes():
            # Dapatkan judul jika ada
            title = self.journals.get(journal_id, {}).get('title', journal_id)
            cocitation_score = sum(self.cocitation_matrix[journal_id].values())
            citation_count = citation_counts.get(journal_id, 0)
            
            nodes.append({
                'id': journal_id,
                'label': title,
                'title': f"{title}\nCitations: {citation_count}\nCo-citations: {cocitation_score}",
                'value': max(citation_count, cocitation_score),
                'cocitation': cocitation_score,
                'citations': citation_count
            })
        
        # Buat edges untuk sitasi
        edge_id = 0
        for source, target in self.citation_graph.edges():
            edges.append({
                'id': edge_id,
                'from': source,
                'to': target,
                'type': 'citation'
            })
            edge_id += 1
        
        # Tambahkan edges untuk ko-sitasi (hanya yang signifikan)
        cocitation_edges = []
        for journal1, citations in self.cocitation_matrix.items():
            for journal2, count in citations.items():
                if count >= 2:  # Minimal 2 ko-sitasi untuk ditampilkan
                    cocitation_edges.append({
                        'id': edge_id,
                        'from': journal1,
                        'to': journal2,
                        'value': count,
                        'type': 'cocitation',
                        'title': f"Co-cited {count} times"
                    })
                    edge_id += 1
        
        # Sort nodes berdasarkan ko-sitasi
        nodes_sorted = sorted(nodes, key=lambda x: x['cocitation'], reverse=True)
        
        # Statistik
        stats = {
            'total_journals': len(all_journals),
            'total_citations': sum(citation_counts.values()),
            'total_cocitations': sum(sum(c.values()) for c in self.cocitation_matrix.values()) // 2,
            'max_cocitation': max(cocitation_scores, key=lambda x: x[1])[1] if cocitation_scores else 0
        }
        
        return {
            'nodes': nodes,
            'citation_edges': edges,
            'cocitation_edges': cocitation_edges,
            'top_journals': nodes_sorted[:10],
            'cocitation_scores': [
                {'journal': j, 'score': s} 
                for j, s in cocitation_scores[:10]
            ],
            'stats': stats
        }
