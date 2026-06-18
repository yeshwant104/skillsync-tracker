const STATUS_STYLES: Record<string, string> = {
  Applied: "bg-blue-100 text-blue-800",
  Interview: "bg-amber-100 text-amber-800",
  Offer: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status] ?? "bg-gray-100 text-gray-800"}`}
    >
      {status}
    </span>
  );
}

const STAGE_ORDER = ["Applied", "Interview", "Offer", "Rejected"];

export function StatusPipeline({ current }: { current: string }) {
  const isRejected = current === "Rejected";
  const stages = isRejected ? ["Applied", "Interview", "Rejected"] : ["Applied", "Interview", "Offer"];
  const activeIdx = stages.indexOf(current);

  return (
    <div className="flex items-center gap-1">
      {stages.map((stage, i) => {
        const isActive = i === activeIdx;
        const isPast = i < activeIdx;
        return (
          <div key={stage} className="flex items-center gap-1">
            <div
              className={`h-2 w-2 rounded-full ${
                isActive
                  ? isRejected && stage === "Rejected"
                    ? "bg-red-500"
                    : "bg-indigo-600"
                  : isPast
                  ? "bg-indigo-400"
                  : "bg-gray-200"
              }`}
            />
            {i < stages.length - 1 && (
              <div className={`h-0.5 w-4 ${isPast || isActive ? "bg-indigo-300" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
