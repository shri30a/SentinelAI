import {
  CheckCircle,
  FileText,
  Loader2,
  RotateCcw,
  UploadCloud,
} from "lucide-react";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

type UploadPanelProps = {
  onFileSelected: (file: File) => void;
  onReset: () => void;
  loading: boolean;
  selectedFileName: string | null;
  selectedFileSize: number | null;
  hasResult: boolean;
};

function UploadPanel({
  onFileSelected,
  onReset,
  loading,
  selectedFileName,
  selectedFileSize,
  hasResult,
}: UploadPanelProps) {
  const formattedSize = selectedFileSize
    ? `${(selectedFileSize / 1024).toFixed(1)} KB`
    : null;

  if (hasResult && selectedFileName) {
    return (
      <Card className="border-slate-800 bg-slate-900/70 text-white">
        <CardHeader>
          <CardTitle>Investigation Status</CardTitle>
          <CardDescription className="text-slate-400">
            SentinelAI completed the mock security investigation.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-col gap-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-emerald-500/10 p-3">
                <CheckCircle className="h-7 w-7 text-emerald-400" />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-white">
                  Analysis Complete
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  {selectedFileName}
                  {formattedSize ? ` • ${formattedSize}` : ""}
                </p>

                <p className="mt-2 text-sm text-emerald-300">
                  Upload received, indicators extracted, MITRE technique mapped,
                  and recommendations generated.
                </p>
              </div>
            </div>

            <Button
              type="button"
              onClick={onReset}
              className="bg-blue-600 hover:bg-blue-500"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Upload Another File
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-800 bg-slate-900/70 text-white">
      <CardHeader>
        <CardTitle>Upload Security Evidence</CardTitle>
        <CardDescription className="text-slate-400">
          Upload a suspicious email, log file, PDF, CSV, or JSON security alert.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <label className="flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-950/70 p-8 text-center transition hover:border-blue-500/70 hover:bg-slate-950">
          <input
            type="file"
            className="hidden"
            accept=".pdf,.txt,.csv,.json,.eml"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onFileSelected(file);
            }}
          />

          <div className="mb-4 rounded-full bg-blue-500/10 p-4">
            {loading ? (
              <Loader2 className="h-10 w-10 animate-spin text-blue-400" />
            ) : (
              <UploadCloud className="h-10 w-10 text-blue-400" />
            )}
          </div>

          <h3 className="text-lg font-semibold text-white">
            {loading ? "Analyzing evidence..." : "Drag and drop evidence here"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-slate-400">
            {selectedFileName
              ? `${selectedFileName}${formattedSize ? ` • ${formattedSize}` : ""}`
              : "Supported files: PDF, TXT, CSV, JSON, EML."}
          </p>

          <Button
            type="button"
            disabled={loading}
            className="mt-6 bg-blue-600 hover:bg-blue-500"
          >
            <FileText className="mr-2 h-4 w-4" />
            {loading ? "Analyzing..." : "Browse Files"}
          </Button>
        </label>

        {loading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-400">
              <span>Running mock investigation</span>
              <span>Processing</span>
            </div>
            <Progress value={65} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default UploadPanel;