import CompletedTimeline from "../components/analysis/CompletedTimeline";
import { useEffect, useState } from "react";
import AnalysisSections from "../components/analysis/AnalysisSections";
import InvestigationProgress from "../components/analysis/InvestigationProgress";
import MetricCards from "../components/dashboard/MetricCards";
import AppHeader from "../components/layout/AppHeader";
import UploadPanel from "../components/upload/UploadPanel";
import { analyzeFile } from "../services/api";
import api from "../services/api";
import type { AnalysisResult } from "../types/analysis";
import type { WorkflowStep } from "../types/workflow";

const workflowSteps: WorkflowStep[] = [
  {
    id: 1,
    label: "Upload received",
    description: "Security artifact has been sent to the backend.",
    progress: 20,
  },
  {
    id: 2,
    label: "Extracting indicators",
    description: "Scanning for domains, IP addresses, emails, and suspicious artifacts.",
    progress: 40,
  },
  {
    id: 3,
    label: "Mapping MITRE ATT&CK",
    description: "Matching observed behavior to known adversary techniques.",
    progress: 65,
  },
  {
    id: 4,
    label: "Generating analyst summary",
    description: "Creating a security analyst-style incident explanation.",
    progress: 85,
  },
  {
    id: 5,
    label: "Finalizing recommendations",
    description: "Preparing remediation steps and response guidance.",
    progress: 100,
  },
];

function Dashboard() {
  const [online, setOnline] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [selectedFileSize, setSelectedFileSize] = useState<number | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    api
      .get("/health")
      .then(() => setOnline(true))
      .catch(() => setOnline(false));
  }, []);

  function startWorkflowAnimation() {
    setCurrentStep(0);
    setProgress(0);

    workflowSteps.forEach((step, index) => {
      setTimeout(() => {
        setCurrentStep(index);
        setProgress(step.progress);
      }, index * 500);
    });
  }

  async function handleFileSelected(file: File) {
    setSelectedFileName(file.name);
    setSelectedFileSize(file.size);
    setResult(null);
    setLoading(true);
    startWorkflowAnimation();

    try {
      const analysis = await analyzeFile(file);
      setCurrentStep(workflowSteps.length);
      setProgress(100);

      setTimeout(() => {
        setResult(analysis);
        setLoading(false);
      }, 500);
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Make sure the backend is running.");
      setLoading(false);
    }
  }
  function handleReset() {
    setResult(null);
    setSelectedFileName(null);
    setSelectedFileSize(null);
    setCurrentStep(0);
    setProgress(0);
  }
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <AppHeader online={online} />

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <section>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-blue-400">
            Investigation Dashboard
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight text-white">
            Analyze suspicious security evidence with AI.
          </h2>

          <p className="mt-3 max-w-3xl text-slate-400">
            SentinelAI helps analysts triage suspicious artifacts, map activity
            to MITRE ATT&CK, extract indicators of compromise, and generate
            incident reports.
          </p>
        </section>

        <UploadPanel
          onFileSelected={handleFileSelected}
          onReset={handleReset}
          loading={loading}
          selectedFileName={selectedFileName}
          selectedFileSize={selectedFileSize}
          hasResult={Boolean(result)}
          />

        <InvestigationProgress
          loading={loading}
          currentStep={currentStep}
          progress={progress}
          steps={workflowSteps}
        />

        <CompletedTimeline visible={Boolean(result)} />

        <MetricCards result={result} loading={loading} />

        <AnalysisSections result={result} />
        </main>
        </div>
    );
}

export default Dashboard;