import { motion } from "framer-motion";
import {
  CheckCircle,
  FileCheck,
  ListFilter,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const completedSteps = [
  {
    title: "File Uploaded",
    description: "Security evidence received by FastAPI.",
    icon: FileCheck,
  },
  {
    title: "Metadata Parsed",
    description: "Filename, size, and artifact type identified.",
    icon: ListFilter,
  },
  {
    title: "IOCs Extracted",
    description: "Domains, IP addresses, and suspicious entities detected.",
    icon: Radar,
  },
  {
    title: "MITRE Mapped",
    description: "Observed behavior mapped to ATT&CK technique.",
    icon: ShieldCheck,
  },
  {
    title: "AI Report Generated",
    description: "Summary and remediation guidance prepared.",
    icon: Sparkles,
  },
];

type CompletedTimelineProps = {
  visible: boolean;
};

function CompletedTimeline({ visible }: CompletedTimelineProps) {
  if (!visible) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-white"
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Investigation Timeline</h3>
          <p className="text-sm text-slate-400">
            Completed steps from upload to final incident summary.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
          <CheckCircle className="h-4 w-4" />
          Complete
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        {completedSteps.map((step, index) => {
          const Icon = step.icon;

          return (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.3 }}
              className="relative rounded-xl border border-slate-800 bg-slate-950/70 p-4"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10">
                <Icon className="h-5 w-5 text-emerald-400" />
              </div>

              <h4 className="text-sm font-semibold text-white">
                {step.title}
              </h4>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                {step.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}

export default CompletedTimeline;