import { motion } from "framer-motion";
import { Activity, Crosshair, FileSearch, ShieldAlert } from "lucide-react";
import type { AnalysisResult } from "../../types/analysis";
import useCountUp from "../../hooks/useCountUp";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

type MetricCardsProps = {
  result: AnalysisResult | null;
  loading: boolean;
};

function getThreatClasses(threat?: string) {
  const normalized = threat?.toLowerCase();

  if (normalized === "high") {
    return {
      badge: "bg-red-500/10 text-red-300 border-red-500/30",
      text: "text-red-400",
      glow: "shadow-[0_0_28px_rgba(248,113,113,0.18)]",
    };
  }

  if (normalized === "medium") {
    return {
      badge: "bg-amber-500/10 text-amber-300 border-amber-500/30",
      text: "text-amber-400",
      glow: "shadow-[0_0_28px_rgba(251,191,36,0.14)]",
    };
  }

  if (normalized === "low") {
    return {
      badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
      text: "text-emerald-400",
      glow: "shadow-[0_0_28px_rgba(52,211,153,0.14)]",
    };
  }

  return {
    badge: "bg-slate-800 text-slate-300 border-slate-700",
    text: "text-white",
    glow: "",
  };
}

function MetricCards({ result, loading }: MetricCardsProps) {
  const animatedConfidence = useCountUp(result?.confidence ?? 0);
  const threatStyle = getThreatClasses(result?.threat_level);

  const metrics = [
    {
      title: "Threat Level",
      customValue: result ? (
        <div className="flex flex-col gap-2">
          <Badge className={`w-fit border px-3 py-1 ${threatStyle.badge}`}>
            {result.threat_level.toUpperCase()}
          </Badge>
          <p className={`text-sm ${threatStyle.text}`}>
            Critical severity signal detected
          </p>
        </div>
      ) : (
        <div className={`text-2xl font-bold ${loading ? "text-blue-400" : "text-white"}`}>
          {loading ? "Analyzing" : "--"}
        </div>
      ),
      icon: ShieldAlert,
      description: result ? "Severity classification" : "Waiting for analysis",
      cardClass: result ? threatStyle.glow : "",
    },
    {
      title: "Confidence",
      customValue: result ? (
        <div>
          <div className="text-2xl font-bold text-white">
            {animatedConfidence}%
          </div>
          <Progress value={animatedConfidence} className="mt-3" />
        </div>
      ) : (
        <div className="text-2xl font-bold text-white">--</div>
      ),
      icon: Activity,
      description: "Model confidence",
      cardClass: "",
    },
    {
      title: "MITRE Technique",
      customValue: (
        <div className="text-2xl font-bold text-white">
          {loading ? "--" : result?.mitre_technique ?? "--"}
        </div>
      ),
      icon: Crosshair,
      description: "Attack mapping",
      cardClass: "",
    },
    {
      title: "Status",
      customValue: (
        <div className={`text-2xl font-bold ${loading ? "text-blue-400" : "text-white"}`}>
          {loading ? "Processing" : result?.status ?? "Idle"}
        </div>
      ),
      icon: FileSearch,
      description: result?.filename ?? "No file uploaded",
      cardClass: "",
    },
  ];

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric, index) => {
        const Icon = metric.icon;

        return (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: index * 0.08, duration: 0.35 }}
          >
            <Card
              className={`h-full border-slate-800 bg-slate-900/70 text-white ${metric.cardClass}`}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">
                  {metric.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-blue-400" />
              </CardHeader>

              <CardContent>
                {metric.customValue}
                <p className="mt-3 text-xs text-slate-500">
                  {metric.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </section>
  );
}

export default MetricCards;