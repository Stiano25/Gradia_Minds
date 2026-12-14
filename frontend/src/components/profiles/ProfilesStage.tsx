import React from 'react'

interface ProfilesStageProps {
  children?: React.ReactNode
  className?: string
  /** Extra texture layer rendered after the built-in grain and glow. */
  texture?: React.ReactNode
}

/** Shared green full-screen background (gradient, glows, grain) for the profiles page and its PIN step. */
export const ProfilesStage: React.FC<ProfilesStageProps> = ({ children, className = '', texture }) => (
  <div
    className={`${/\b(fixed|absolute|sticky)\b/.test(className) ? '' : 'relative '}isolate text-white ${className}`}
    style={{ background: 'radial-gradient(120% 90% at 50% 0%, #05BE55 0%, #038A43 75%)' }}
  >
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute rounded-full blur-[60px] bg-[#FFC81E] opacity-[0.22] w-[300px] h-[280px] -left-20 -top-[100px] md:w-[620px] md:h-[520px] md:-left-[120px] md:-top-40" />
      <div className="absolute rounded-full blur-[60px] bg-[#7FF0B0] opacity-30 w-80 h-[300px] -right-[90px] -bottom-[120px] md:w-[640px] md:h-[520px] md:-right-[140px] md:-bottom-[180px]" />
      <div
        className="absolute inset-0 opacity-[0.55] mix-blend-overlay"
        style={{ background: 'url(/brand/gradia/grain.png) repeat', backgroundSize: '300px' }}
      />
      {texture}
    </div>
    {children}
  </div>
)

export default ProfilesStage
