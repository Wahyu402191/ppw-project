import networkx as nx
from collections import defaultdict, Counter
import numpy as np

class JournalAnalyzer:
    def __init__(self):
        self.journals = {}
        self.citation_graph = nx.DiGraph()
        self.cocitation_matrix = defaultdict(lambda: defaultdict(int))
        
    def add_journal(self, journal_id, title, references):
        """Add journal and its references"""
        self.journals[journal_id] = {
            'id': journal_id,
            'title': title,
            'references': references,
            'year': None,  # Could be extracted from metadata
            'authors': []
        }
        
        # Add to citation graph
        self.citation_graph.add_node(journal_id, title=title)
        
        # Add citation edges
        for ref in references:
            self.citation_graph.add_edge(journal_id, ref)
    
    def calculate_cocitation(self):
        """Calculate co-citation matrix between journals"""
        self.cocitation_matrix = defaultdict(lambda: defaultdict(int))
        
        # For each citing journal, find pairs of references cited together
        for journal_id, journal_data in self.journals.items():
            references = journal_data['references']
            
            # Calculate co-citation for each pair
            for i, ref1 in enumerate(references):
                for ref2 in references[i+1:]:
                    self.cocitation_matrix[ref1][ref2] += 1
                    self.cocitation_matrix[ref2][ref1] += 1
        
        return self.cocitation_matrix
    
    def get_cocitation_scores(self):
        """Get co-citation scores for each journal"""
        cocitation_scores = defaultdict(int)
        
        # Sum total co-citations for each journal
        for journal1, citations in self.cocitation_matrix.items():
            for journal2, count in citations.items():
                cocitation_scores[journal1] += count
        
        # Sort by score
        sorted_scores = sorted(
            cocitation_scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        return sorted_scores
    
    def get_citation_counts(self):
        """Calculate citation frequency for each journal"""
        citation_counts = defaultdict(int)
        
        # Count how many times each journal is cited
        for journal_id, journal_data in self.journals.items():
            for ref in journal_data['references']:
                citation_counts[ref] += 1
        
        return citation_counts
    
    def compute_louvain_clusters(self, cocitation_graph):
        """Compute Louvain clustering for community detection"""
        try:
            # Use Louvain algorithm for community detection
            communities = nx.community.louvain_communities(cocitation_graph, seed=42)
            
            # Map nodes to cluster IDs
            cluster_map = {}
            for cluster_id, community in enumerate(communities, 1):
                for node in community:
                    cluster_map[node] = cluster_id
            
            modularity = nx.community.modularity(cocitation_graph, communities)
            
            return cluster_map, len(communities), modularity
        except:
            # Fallback if Louvain not available
            return {node: 1 for node in cocitation_graph.nodes()}, 1, 0.0
    
    def compute_centrality_metrics(self, graph):
        """Compute centrality metrics for network analysis"""
        metrics = {}
        
        if graph.number_of_nodes() == 0:
            return metrics
        
        try:
            # Degree centrality
            metrics['degree'] = nx.degree_centrality(graph)
            
            # Betweenness centrality (identifies bridge nodes)
            metrics['betweenness'] = nx.betweenness_centrality(graph, weight='weight')
            
            # PageRank
            metrics['pagerank'] = nx.pagerank(graph, weight='weight')
            
            # Clustering coefficient
            if isinstance(graph, nx.Graph):
                metrics['clustering'] = nx.clustering(graph, weight='weight')
        except:
            pass
        
        return metrics
    
    def analyze(self):
        """Complete analysis of journals and co-citations"""
        # Calculate co-citation
        self.calculate_cocitation()
        
        # Get scores
        cocitation_scores = self.get_cocitation_scores()
        citation_counts = self.get_citation_counts()
        
        # Build co-citation graph (undirected, weighted)
        cocitation_graph = nx.Graph()
        for journal1, citations in self.cocitation_matrix.items():
            for journal2, weight in citations.items():
                if weight >= 1:  # Minimum threshold
                    cocitation_graph.add_edge(journal1, journal2, weight=weight)
        
        # Compute clustering
        cluster_map, num_clusters, modularity = self.compute_louvain_clusters(cocitation_graph)
        
        # Compute centrality metrics
        centrality_metrics = self.compute_centrality_metrics(cocitation_graph)
        
        # Prepare visualization data
        nodes = []
        citation_edges = []
        cocitation_edges = []
        
        # Create nodes with enhanced metadata
        all_journal_ids = set(self.journals.keys())
        for journal_id in self.citation_graph.nodes():
            title = self.journals.get(journal_id, {}).get('title', journal_id)
            cocitation_score = sum(self.cocitation_matrix[journal_id].values())
            citation_count = citation_counts.get(journal_id, 0)
            cluster = cluster_map.get(journal_id, 1)
            
            # Get centrality metrics
            degree = centrality_metrics.get('degree', {}).get(journal_id, 0)
            betweenness = centrality_metrics.get('betweenness', {}).get(journal_id, 0)
            pagerank = centrality_metrics.get('pagerank', {}).get(journal_id, 0)
            clustering_coef = centrality_metrics.get('clustering', {}).get(journal_id, 0)
            
            nodes.append({
                'id': journal_id,
                'label': title,
                'title': (
                    f"{title}\n"
                    f"Citations: {citation_count}\n"
                    f"Co-citations: {cocitation_score}\n"
                    f"Cluster: {cluster}\n"
                    f"Betweenness: {betweenness:.4f}\n"
                    f"PageRank: {pagerank:.4f}"
                ),
                'value': max(citation_count, cocitation_score),
                'cocitation': cocitation_score,
                'citations': citation_count,
                'cluster': cluster,
                'degree': degree,
                'betweenness': betweenness,
                'pagerank': pagerank,
                'clustering': clustering_coef
            })
        
        # Citation edges
        edge_id = 0
        for source, target in self.citation_graph.edges():
            citation_edges.append({
                'id': edge_id,
                'from': source,
                'to': target,
                'type': 'citation'
            })
            edge_id += 1
        
        # Co-citation edges (only significant ones)
        for journal1, citations in self.cocitation_matrix.items():
            for journal2, count in citations.items():
                if count >= 2 and journal1 < journal2:  # Avoid duplicates
                    cocitation_edges.append({
                        'id': edge_id,
                        'from': journal1,
                        'to': journal2,
                        'value': count,
                        'type': 'cocitation',
                        'title': f"Co-cited {count} times"
                    })
                    edge_id += 1
        
        # Sort nodes by co-citation score
        nodes_sorted = sorted(nodes, key=lambda x: x['cocitation'], reverse=True)
        
        # Cluster analysis
        cluster_summary = self._analyze_clusters(nodes_sorted, num_clusters)
        
        # Statistics
        stats = {
            'total_journals': len(all_journal_ids),
            'total_citations': sum(citation_counts.values()),
            'total_cocitations': sum(sum(c.values()) for c in self.cocitation_matrix.values()) // 2,
            'max_cocitation': max(cocitation_scores, key=lambda x: x[1])[1] if cocitation_scores else 0,
            'num_clusters': num_clusters,
            'modularity': modularity,
            'network_density': nx.density(cocitation_graph) if cocitation_graph.number_of_nodes() > 0 else 0,
            'avg_clustering': sum(centrality_metrics.get('clustering', {}).values()) / max(len(centrality_metrics.get('clustering', {})), 1) if centrality_metrics.get('clustering') else 0
        }
        
        return {
            'nodes': nodes,
            'citation_edges': citation_edges,
            'cocitation_edges': cocitation_edges,
            'top_journals': nodes_sorted[:15],
            'cocitation_scores': [
                {'journal': j, 'score': s} 
                for j, s in cocitation_scores[:15]
            ],
            'stats': stats,
            'cluster_summary': cluster_summary,
            'centrality_metrics': centrality_metrics
        }
    
    def _analyze_clusters(self, nodes, num_clusters):
        """Analyze cluster composition"""
        clusters = defaultdict(list)
        
        for node in nodes:
            cluster_id = node.get('cluster', 1)
            clusters[cluster_id].append({
                'id': node['id'],
                'title': node['label'],
                'cocitation': node['cocitation'],
                'citations': node['citations']
            })
        
        summary = []
        for cluster_id in sorted(clusters.keys()):
            members = clusters[cluster_id]
            summary.append({
                'cluster_id': cluster_id,
                'size': len(members),
                'total_cocitation': sum(m['cocitation'] for m in members),
                'avg_citations': sum(m['citations'] for m in members) / len(members) if members else 0,
                'top_members': [m['title'] for m in sorted(members, key=lambda x: x['cocitation'], reverse=True)[:3]]
            })
        
        return summary
