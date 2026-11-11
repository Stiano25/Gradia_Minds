import type { Icon } from '@phosphor-icons/react'

interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon?: Icon
  iconColor?: string
  trend?: { value: string; isPositive: boolean }
}

/** A single figure with its label. No icon tile, no glow. */
export const MetricCard = ({ title, value, subtitle, trend }: MetricCardProps) => (
  <div className="rounded-xl border border-adm-line bg-white p-5">
    <p className="text-[13px] text-adm-muted">{title}</p>
    <p className="tnum mt-1 font-display text-[30px] font-semibold leading-none">{value}</p>
    {(subtitle || trend) && (
      <p className={`tnum mt-2 text-[13px] ${trend?.isPositive ? 'text-[#13766C]' : 'text-adm-muted'}`}>
        {trend ? `${trend.value} · ` : ''}
        {subtitle}
      </p>
    )}
  </div>
)
