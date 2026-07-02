import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe,
  Lock,
  Mail,
  Network,
  RotateCcw,
  Search,
  ShieldQuestion,
  Upload,
} from "lucide-react";

import type { AnalysisResult } from "../../types/analysis";
import useTypewriter from "../../hooks/useTypewriter";
import { downloadReport } from "../../services/api";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";

type AnalysisSectionsProps = {
  result: AnalysisResult | null;
};

function getIocIcon(ioc: string) {
  if (ioc.includes("@")) return Mail;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ioc)) return Network;
  if (ioc.includes(".")) return Globe;
  return ShieldQuestion;
}

function getActionIcon(action: string) {
  const lower = action.toLowerCase();

  if (lower.includes("block")) return Lock;
  if (lower.includes("reset")) return RotateCcw;
  if (lower.includes("review")) return Search;
  if (lower.includes("multi-factor") || lower.includes("mfa")) return CheckCircle2;
  if (lower.includes("monitor")) return Activity;
  if (lower.includes("upload")) return Upload;
  if (lower.includes("escalate")) return ArrowUpRight;

  return AlertTriangle;
}

function getPriority(index: number) {
  const priorities = [
    { code: "P1", label: "Critical" },
    { code: "P2", label: "High" },
    { code: "P3", label: "Medium" },
    { code: "P4", label: "Low" },
  ];

  return priorities[index] ?? priorities[3];
}

function AnalysisSections({ result }: AnalysisSectionsProps) {
  const summaryText = result
    ? result.summary
    : "Waiting for uploaded evidence. Once a file is submitted, SentinelAI will summarize the incident, classify severity, and generate a security analyst-style explanation.";

  const displayedSummary = useTypewriter(summaryText, result ? 12 : 0);

  const defaultIocs = ["IP Addresses", "Domains", "Hashes", "Emails", "Processes"];
  const actions = result ? result.recommendations : [];

  return (
    <section className="grid gap-6 lg:grid-cols-3">
      <motion.div
        className="lg:col-span-2"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Card className="h-full border-slate-800 bg-slate-900/70 text-white">
          <CardHeader>
            <CardTitle>AI Investigation Summary</CardTitle>
          </CardHeader>

          <CardContent>
            <p className="leading-7 text-slate-400">
              {displayedSummary}
              {result && (
                <span className="ml-1 inline-block h-5 w-2 animate-pulse bg-blue-400 align-middle" />
              )}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.35 }}
      >
        <Card className="h-full border-slate-800 bg-slate-900/70 text-white">
          <CardHeader>
            <CardTitle>Indicators of Compromise</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-wrap gap-2">
            {result
              ? result.iocs.map((ioc) => {
                  const Icon = getIocIcon(ioc);

                  return (
                    <Badge
                      key={ioc}
                      className="gap-2 border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-blue-200 hover:bg-blue-500/20"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {ioc}
                    </Badge>
                  );
                })
              : defaultIocs.map((item) => (
                  <Badge key={item} variant="secondary">
                    {item}
                  </Badge>
                ))}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        className="lg:col-span-3"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.35 }}
      >
        <Card className="border-slate-800 bg-slate-900/70 text-white">
          <CardHeader>
            <CardTitle>Recommended Actions</CardTitle>
          </CardHeader>

          <CardContent>
            {result ? (
              <div className="grid gap-3 md:grid-cols-2">
                {actions.map((action, index) => {
                  const Icon = getActionIcon(action);
                  const priority = getPriority(index);

                  return (
                    <motion.div
                      key={action}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.07, duration: 0.3 }}
                      className="flex gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                    >
                      <div className="mt-1 rounded-full bg-blue-500/10 p-2">
                        <Icon className="h-4 w-4 text-blue-400" />
                      </div>

                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          <Badge
                            className={
                              priority.code === "P1"
                                ? "border-red-500/30 bg-red-500/10 text-red-300"
                                : priority.code === "P2"
                                ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                : priority.code === "P3"
                                ? "border-blue-500/30 bg-blue-500/10 text-blue-300"
                                : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            }
                          >
                            {priority.code} • {priority.label}
                          </Badge>

                          <span className="text-xs uppercase tracking-wide text-slate-500">
                            Incident Response
                          </span>
                        </div>

                        <p className="text-sm leading-6 text-slate-300">
                          {action}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-6 text-slate-400">
                Upload security evidence to generate prioritized incident
                response actions.
              </div>
            )}

            {result && (
              <div className="mt-6 flex justify-end">
                <Button
                  onClick={() => downloadReport(result)}
                  className="bg-blue-600 hover:bg-blue-500"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Incident Report
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}

export default AnalysisSections;