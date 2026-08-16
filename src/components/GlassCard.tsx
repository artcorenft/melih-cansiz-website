import { CSSProperties, HTMLAttributes } from "react";

function cn(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function GlassCard({
  className,
  radius = 28,
  style,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { radius?: number }) {
  return (
    <div
      className={cn("glass-surface relative", className)}
      style={{ "--glass-radius": `${radius}px`, ...style } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  );
}
