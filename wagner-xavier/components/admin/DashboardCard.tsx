export function DashboardCard({
  title, value, icon, color, bg
}: {
  title: string; value: number | string; icon: string; color: string; bg: string
}) {
  return (
    <div className="card">
      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center text-2xl mb-4`}>
        {icon}
      </div>
      <div className={`text-3xl font-black ${color} mb-1`}>{value}</div>
      <div className="text-dark-400 text-sm">{title}</div>
    </div>
  )
}
