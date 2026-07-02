export type AnalysisResult = {
  filename: string;
  file_size: number;
  threat_level: string;
  confidence: number;
  mitre_technique: string;
  status: string;
  summary: string;
  iocs: string[];
  recommendations: string[];
};