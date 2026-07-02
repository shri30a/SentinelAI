import { CheckCircle, Shield, XCircle } from "lucide-react";

type AppHeaderProps = {
  online: boolean;
};

function AppHeader({ online }: AppHeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-2">
            <Shield className="h-6 w-6 text-blue-400" />
          </div>

          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              SentinelAI
            </h1>
            <p className="text-sm text-slate-400">
              AI Security Operations Copilot
            </p>
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
            online
              ? "bg-emerald-500/10 text-emerald-300"
              : "bg-red-500/10 text-red-300"
          }`}
        >
          {online ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          {online ? "Backend Online" : "Backend Offline"}
        </div>
      </div>
    </header>
  );
}

export default AppHeader;