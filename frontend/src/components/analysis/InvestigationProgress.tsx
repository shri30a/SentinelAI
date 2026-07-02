import { CheckCircle, Loader2 } from "lucide-react";
import { Progress } from "../ui/progress";
import type { WorkflowStep } from "../../types/workflow";

type InvestigationProgressProps = {
  loading: boolean;
  currentStep: number;
  progress: number;
  steps: WorkflowStep[];
};

function InvestigationProgress({
  loading,
  currentStep,
  progress,
  steps,
}: InvestigationProgressProps) {
  if (!loading) return null;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-white">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Investigation Progress</h3>
          <p className="text-sm text-slate-400">
            SentinelAI is analyzing the uploaded evidence.
          </p>
        </div>

        <span className="text-sm font-medium text-blue-400">{progress}%</span>
      </div>

      <Progress value={progress} />

      <div className="mt-6 space-y-4">
        {steps.map((step, index) => {
          const completed = index < currentStep;
          const active = index === currentStep;

          return (
            <div key={step.id} className="flex gap-3">
              <div className="mt-1">
                {completed ? (
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                ) : active ? (
                  <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
                ) : (
                  <div className="h-5 w-5 rounded-full border border-slate-600" />
                )}
              </div>

              <div>
                <p
                  className={
                    active || completed
                      ? "font-medium text-white"
                      : "font-medium text-slate-500"
                  }
                >
                  {step.label}
                </p>
                <p className="text-sm text-slate-500">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default InvestigationProgress;