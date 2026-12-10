# Panduan Input Data Jurnal

## Format Data JSON

Data jurnal harus dalam format JSON array dengan struktur sebagai berikut:

```json
[
  {
    "id": "J1",
    "title": "Judul Jurnal atau Paper",
    "references": ["J2", "J3", "J4"]
  }
]
```

### Penjelasan Field:

- **id**: Identifier unik untuk jurnal (wajib)
- **title**: Judul lengkap jurnal atau paper (wajib)  
- **references**: Array berisi ID jurnal yang dikutip/direferensikan (wajib, bisa array kosong `[]`)

---

## Contoh Data Lengkap (10 Jurnal)

```json
[
  {
    "id": "J1",
    "title": "Machine Learning in Healthcare",
    "references": ["J5", "J6", "J7"]
  },
  {
    "id": "J2",
    "title": "Deep Learning Applications",
    "references": ["J5", "J6", "J8"]
  },
  {
    "id": "J3",
    "title": "Neural Networks for Image Recognition",
    "references": ["J5", "J7", "J9"]
  },
  {
    "id": "J4",
    "title": "Natural Language Processing",
    "references": ["J6", "J8", "J10"]
  },
  {
    "id": "J5",
    "title": "Introduction to Artificial Intelligence",
    "references": []
  },
  {
    "id": "J6",
    "title": "Statistical Learning Theory",
    "references": []
  },
  {
    "id": "J7",
    "title": "Computer Vision Fundamentals",
    "references": []
  },
  {
    "id": "J8",
    "title": "Pattern Recognition Methods",
    "references": []
  },
  {
    "id": "J9",
    "title": "Convolutional Neural Networks",
    "references": ["J5", "J7"]
  },
  {
    "id": "J10",
    "title": "Recurrent Neural Networks",
    "references": ["J5", "J6"]
  }
]
```

---

## Cara Input Data

### Method 1: Load Sample Data (Paling Mudah)

1. Buka tab "Journal Co-Citation Analysis"
2. Klik tombol **"Load Sample Data"**
3. Data akan otomatis ter-load ke textarea
4. Klik **"Analyze Co-Citation"**

### Method 2: Copy-Paste JSON

1. Buka tab "Journal Co-Citation Analysis"
2. Copy contoh JSON di atas
3. Paste ke dalam textarea
4. Klik **"Analyze Co-Citation"**

### Method 3: Input Manual (Form)

1. Scroll ke bagian "Add Journals Manually"
2. Isi form:
   - **Journal ID**: Contoh `J1`
   - **Journal Title**: Contoh `Machine Learning in Healthcare`
   - **References**: Contoh `J5,J6,J7` (dipisah koma, tanpa spasi)
3. Klik **"Add Journal"**
4. Ulangi untuk jurnal lainnya
5. Setelah selesai, klik **"Analyze Co-Citation"**

---

## Interpretasi Hasil

### Statistics

- **Total Journals**: Jumlah jurnal dalam dataset
- **Citations**: Total sitasi yang terjadi
- **Co-Citations**: Jumlah pasangan ko-sitasi
- **Clusters**: Jumlah cluster (community) yang terdeteksi oleh Louvain algorithm
- **Modularity**: Kualitas clustering (0-1, semakin tinggi semakin baik)
- **Network Density**: Kepadatan network (0-1)

### Cluster Analysis

Setiap cluster menunjukkan:
- **Cluster ID**: Nomor cluster
- **Size**: Jumlah jurnal dalam cluster
- **Total Co-Citation**: Total skor ko-sitasi dalam cluster
- **Avg. Citations**: Rata-rata sitasi per jurnal
- **Top Members**: 3 jurnal paling penting dalam cluster

### Graph Visualization

- **Node Color**: Menunjukkan cluster membership
- **Node Size**: Proporsional dengan jumlah sitasi
- **Blue Edges**: Citation links (directed)
- **Green Dashed Edges**: Co-citation links (undirected)

### Top Journals

Ranking jurnal berdasarkan total co-citation score, menunjukkan jurnal mana yang paling sering dikutip bersama dengan jurnal lain.

---

## Contoh Dataset Lain

### Dataset Domain: Bioinformatics

```json
[
  {
    "id": "B1",
    "title": "Genome Sequencing Methods",
    "references": ["B4", "B5"]
  },
  {
    "id": "B2",
    "title": "Protein Structure Prediction",
    "references": ["B4", "B6"]
  },
  {
    "id": "B3",
    "title": "Gene Expression Analysis",
    "references": ["B5", "B6"]
  },
  {
    "id": "B4",
    "title": "Computational Biology Fundamentals",
    "references": []
  },
  {
    "id": "B5",
    "title": "Bioinformatics Algorithms",
    "references": []
  },
  {
    "id": "B6",
    "title": "Molecular Biology Basics",
    "references": []
  }
]
```

### Dataset Domain: Economics

```json
[
  {
    "id": "E1",
    "title": "Macroeconomic Theory and Policy",
    "references": ["E4", "E5"]
  },
  {
    "id": "E2",
    "title": "International Trade Economics",
    "references": ["E4", "E6"]
  },
  {
    "id": "E3",
    "title": "Behavioral Economics",
    "references": ["E5", "E6"]
  },
  {
    "id": "E4",
    "title": "Principles of Economics",
    "references": []
  },
  {
    "id": "E5",
    "title": "Economic Statistics and Econometrics",
    "references": []
  },
  {
    "id": "E6",
    "title": "Game Theory Applications",
    "references": []
  }
]
```

---

## Tips

1. **Minimal 5 jurnal** untuk hasil analisis yang bermakna
2. **Jurnal foundation** (yang banyak dikutip) biasanya punya `references: []`
3. **ID harus unik** - tidak boleh ada duplikat
4. **References harus valid** - pastikan ID yang direferensikan ada di dataset
5. **Ko-sitasi muncul** ketika 2 jurnal dikutip bersama minimal 2x

---

## Troubleshooting

### Error: "Data jurnal tidak boleh kosong"
- Pastikan textarea tidak kosong atau sudah add jurnal manual

### Error: "Invalid JSON format"
- Cek bracket `[` dan `]` sudah benar
- Cek comma `,` tidak ada yang kurang atau lebih
- Cek quotes `"` sudah berpasangan

### Graph tidak muncul
- Pastikan minimal ada 2 jurnal dengan references
- Pastikan references ID valid (ada di dataset)

### Cluster hanya 1
- Dataset terlalu kecil atau terlalu homogen
- Tambah lebih banyak jurnal dengan references berbeda
