export function BackgroundGradient() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Deeper cool base */}
      <div className="absolute inset-0 bg-[#e8f0eb]" />

      {/* Aurora washes — deeper tones */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background: `
            radial-gradient(ellipse 130% 60% at 10% 0%, #86efac60 0%, transparent 55%),
            radial-gradient(ellipse 90% 55% at 90% 8%, #a5b4fc55 0%, transparent 50%),
            radial-gradient(ellipse 110% 45% at 50% 100%, #7dd3fc45 0%, transparent 50%)
          `,
        }}
      />

      {/* Mint orb — top right */}
      <div
        className="absolute -top-32 -right-32 h-[480px] w-[480px] rounded-full blur-3xl animate-pulse"
        style={{
          background: "radial-gradient(circle, #4ade8055 0%, #22c55e30 50%, transparent 70%)",
          animationDuration: "7s",
        }}
      />

      {/* Lavender orb — bottom left */}
      <div
        className="absolute -bottom-40 -left-40 h-[520px] w-[520px] rounded-full blur-3xl animate-pulse"
        style={{
          background: "radial-gradient(circle, #818cf855 0%, #6366f130 50%, transparent 70%)",
          animationDuration: "9s",
        }}
      />

      {/* Center glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[700px] w-[700px] rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, #bae6fd25 0%, transparent 65%)",
        }}
      />

      {/* Floating accent — mid right */}
      <div
        className="absolute top-1/3 right-1/4 h-52 w-52 rounded-full blur-2xl animate-pulse"
        style={{
          background: "radial-gradient(circle, #34d39940 0%, transparent 70%)",
          animationDuration: "5s",
          animationDelay: "1.5s",
        }}
      />

      {/* Floating accent — mid left */}
      <div
        className="absolute bottom-1/3 left-1/4 h-44 w-44 rounded-full blur-2xl animate-pulse"
        style={{
          background: "radial-gradient(circle, #818cf835 0%, transparent 70%)",
          animationDuration: "6s",
          animationDelay: "3s",
        }}
      />

      {/* Dot grid — darker for visibility */}
      <div
        className="absolute inset-0 opacity-[0.10]"
        style={{
          backgroundImage: `radial-gradient(circle, #064e3b 1px, transparent 1px)`,
          backgroundSize: "38px 38px",
        }}
      />

      {/* Subtle diagonal grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            #000 0px,
            #000 1px,
            transparent 1px,
            transparent 8px
          )`,
        }}
      />
    </div>
  );
}

export function HeroGradient() {
  return (
    <>
      {/* Mint-indigo crown glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[860px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at top, #4ade8040 0%, #818cf830 55%, transparent 70%)",
        }}
      />

      {/* Fade to page bg at bottom */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 25%, #e8f0eb80 65%, #e8f0eb 100%)",
        }}
      />

      {/* Lateral wash */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          background:
            "linear-gradient(110deg, #86efac30 0%, transparent 45%, #a5b4fc28 100%)",
        }}
      />
    </>
  );
}