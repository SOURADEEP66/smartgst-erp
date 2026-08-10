function SummaryCard({ label, value, subtext, accent = false }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className={`text-2xl font-semibold mt-1.5 tabular-nums ${accent ? 'text-accent' : 'text-gray-800'}`}>
        {value}
      </p>
      {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
    </div>
  );
}

export default SummaryCard;