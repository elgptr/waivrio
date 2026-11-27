export interface SkillDefinition {
  id: string;
  labelId: string;
  labelEn: string;
  keywords: string[];
}

export const SKILL_TAXONOMY: SkillDefinition[] = [
  {
    id: 'Data Science & AI',
    labelId: 'Data Science & AI',
    labelEn: 'Data Science & AI',
    keywords: [
      'data science', 'data scientist', 'data analytics', 'data engineering', 'big data',
      'artificial intelligence', 'machine learning', 'deep learning', 'neural network',
      'pytorch', 'tensorflow', 'scikit-learn', 'pandas', 'numpy', 'spark', 'hadoop',
      'nlp', 'natural language processing', 'llm', 'computer vision', 'predictive modeling',
      'statistics', 'statistical', 'econometrics', 'sql', 'tableau', 'power bi', 'rag',
      'generative ai', 'reinforcement learning', 'time series', 'bioinformatics', 'jupyter'
    ]
  },
  {
    id: 'Computer Science',
    labelId: 'Ilmu Komputer & Software',
    labelEn: 'Computer Science',
    keywords: [
      'computer science', 'software engineering', 'software developer', 'full stack',
      'backend', 'frontend', 'react', 'typescript', 'javascript', 'node.js', 'python',
      'java', 'c++', 'golang', 'rust', 'kubernetes', 'docker', 'cloud computing', 'aws',
      'gcp', 'azure', 'microservices', 'distributed systems', 'algorithms', 'data structures',
      'informatics', 'computing', 'devops', 'git', 'linux', 'api', 'database', 'postgresql'
    ]
  },
  {
    id: 'Cybersecurity',
    labelId: 'Keamanan Siber',
    labelEn: 'Cybersecurity',
    keywords: [
      'cybersecurity', 'cyber security', 'information security', 'infosec', 'network security',
      'penetration testing', 'pentest', 'ethical hacking', 'soc', 'siem', 'cryptography',
      'vulnerability', 'incident response', 'malware', 'digital forensics', 'iso 27001',
      'zero trust', 'owasp', 'threat intelligence', 'cloud security', 'cissp', 'ceh'
    ]
  },
  {
    id: 'Business & Finance',
    labelId: 'Bisnis, Ekonomi & Keuangan',
    labelEn: 'Business & Finance',
    keywords: [
      'finance', 'financial', 'business', 'management', 'economics', 'accounting', 'audit',
      'investment', 'banking', 'fintech', 'corporate finance', 'valuation', 'portfolio',
      'risk management', 'supply chain', 'logistics', 'marketing', 'strategy', 'consulting',
      'product management', 'mba', 'cfa', 'bloomberg', 'excel', 'entrepreneurship', 'actuarial'
    ]
  },
  {
    id: 'Renewable Energy',
    labelId: 'Energi Terbarukan',
    labelEn: 'Renewable Energy',
    keywords: [
      'renewable energy', 'solar', 'photovoltaic', 'wind energy', 'wind turbine', 'hydropower',
      'geothermal', 'hydrogen', 'battery', 'energy storage', 'smart grid', 'power systems',
      'electrical power', 'energy transition', 'clean energy', 'energy management', 'hvdc',
      'bioenergy', 'power plant', 'grid integration', 'decarbonization'
    ]
  },
  {
    id: 'Sustainability',
    labelId: 'Keberlanjutan & Lingkungan',
    labelEn: 'Sustainability',
    keywords: [
      'sustainability', 'sustainable', 'esg', 'climate change', 'environmental', 'ecology',
      'carbon', 'net zero', 'circular economy', 'green deal', 'conservation', 'forestry',
      'biodiversity', 'water resources', 'waste management', 'life cycle assessment', 'lca',
      'sdg', 'gis', 'remote sensing', 'hydrology', 'earth science'
    ]
  },
  {
    id: 'Engineering',
    labelId: 'Teknik & Rekayasa',
    labelEn: 'Engineering',
    keywords: [
      'engineering', 'mechanical', 'electrical', 'mechatronics', 'robotics', 'control systems',
      'civil engineering', 'structural', 'chemical engineering', 'process engineering',
      'materials science', 'aerospace', 'automotive', 'cad', 'solidworks', 'matlab', 'simulink',
      'ansys', 'plc', 'iot', 'embedded systems', 'semiconductor', 'vlsi', 'manufacturing', 'telecommunications'
    ]
  },
  {
    id: 'Biotechnology',
    labelId: 'Bioteknologi & Hayati',
    labelEn: 'Biotechnology',
    keywords: [
      'biotechnology', 'molecular biology', 'biosciences', 'biochemistry', 'genetics', 'genomics',
      'crispr', 'pcr', 'microbiology', 'cell biology', 'biomedical', 'bioengineering',
      'proteomics', 'fermentation', 'life sciences', 'neuroscience', 'immunology', 'sequencing'
    ]
  },
  {
    id: 'Healthcare & Medicine',
    labelId: 'Kesehatan & Kedokteran',
    labelEn: 'Healthcare & Medicine',
    keywords: [
      'public health', 'medicine', 'medical', 'clinical', 'epidemiology', 'biostatistics',
      'pharmacy', 'pharmacology', 'nursing', 'global health', 'healthcare', 'hospital',
      'health policy', 'health economics', 'nutrition', 'toxicology', 'md', 'dr', 'patient care'
    ]
  },
  {
    id: 'Public Policy & Law',
    labelId: 'Kebijakan Publik & Hukum',
    labelEn: 'Public Policy & Law',
    keywords: [
      'public policy', 'policy analysis', 'governance', 'international relations', 'diplomacy',
      'law', 'legal', 'll.b', 'human rights', 'regulation', 'compliance', 'political science',
      'public administration', 'development studies', 'ngo', 'united nations', 'advocacy', 'legislation'
    ]
  },
  {
    id: 'UI/UX & Design',
    labelId: 'UI/UX & Desain Digital',
    labelEn: 'UI/UX & Design',
    keywords: [
      'ui/ux', 'ux design', 'ui design', 'user experience', 'user research', 'interaction design',
      'human-computer interaction', 'hci', 'product design', 'figma', 'sketch', 'adobe xd',
      'wireframe', 'prototyping', 'usability testing', 'design system', 'industrial design',
      'graphic design', 'visual communication', 'service design'
    ]
  },
  {
    id: 'Architecture & Urban',
    labelId: 'Arsitektur & Tata Kota',
    labelEn: 'Architecture & Urban',
    keywords: [
      'architecture', 'architectural', 'urban planning', 'urban design', 'urbanism',
      'spatial planning', 'landscape architecture', 'smart cities', 'autocad', 'revit',
      'bim', 'rhino', 'grasshopper', 'sustainable architecture', 'regional planning', 'housing'
    ]
  },
  {
    id: 'Education & Social',
    labelId: 'Pendidikan & Ilmu Sosial',
    labelEn: 'Education & Social',
    keywords: [
      'education', 'teaching', 'pedagogy', 'curriculum', 'tesol', 'linguistics', 'edtech',
      'sociology', 'psychology', 'anthropology', 'communication', 'media studies',
      'journalism', 'social work', 'training', 'lecturer', 'instructional design'
    ]
  },
  {
    id: 'Natural Sciences & Math',
    labelId: 'Sains Murni & Matematika',
    labelEn: 'Natural Sciences & Math',
    keywords: [
      'mathematics', 'applied math', 'physics', 'quantum', 'photonics', 'optics',
      'chemistry', 'organic chemistry', 'analytical chemistry', 'geoscience', 'geology',
      'astronomy', 'oceanography', 'marine science', 'computational physics', 'stochastic'
    ]
  }
];

export const REGIONS = [
  'All',
  'Europe',
  'Asia',
  'North America',
  'Oceania',
  'Middle East',
  'Latin America & Africa'
] as const;

export const REGION_LABELS: Record<string, { id: string; en: string }> = {
  All: { id: 'Semua Wilayah', en: 'All Regions' },
  Europe: { id: 'Eropa', en: 'Europe' },
  Asia: { id: 'Asia', en: 'Asia' },
  'North America': { id: 'Amerika Utara', en: 'North America' },
  Oceania: { id: 'Oseania', en: 'Oceania' },
  'Middle East': { id: 'Timur Tengah', en: 'Middle East' },
  'Latin America & Africa': { id: 'Amerika Latin & Afrika', en: 'Latin America & Africa' }
};

export function getSkillLabel(skillId: string, lang: 'id' | 'en'): string {
  const found = SKILL_TAXONOMY.find((s) => s.id === skillId);
  if (!found) return skillId;
  return lang === 'id' ? found.labelId : found.labelEn;
}
