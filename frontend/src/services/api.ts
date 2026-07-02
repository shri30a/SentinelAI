import axios from "axios";
import type { AnalysisResult } from "../types/analysis";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export async function analyzeFile(file: File): Promise<AnalysisResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<AnalysisResult>("/analyze", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
export async function downloadReport(result: AnalysisResult) {
  const response = await api.post("/report", result, {
    responseType: "blob",
  });

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");

  link.href = url;
  link.setAttribute("download", "sentinelai_incident_report.pdf");
  document.body.appendChild(link);
  link.click();

  link.remove();
  window.URL.revokeObjectURL(url);
}

export default api;