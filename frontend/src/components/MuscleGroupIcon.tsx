interface MuscleGroupIconProps {
  muscleGroup: string;
  className?: string;
  size?: number;
}

export function MuscleGroupIcon({ muscleGroup, className = "", size = 24 }: MuscleGroupIconProps) {
  const dotSize = Math.round(size * 0.4);

  return (
    <span
      className={`inline-block shrink-0 rounded-full bg-current ${className}`}
      style={{ width: dotSize, height: dotSize }}
      role="img"
      aria-label={muscleGroup.replace(/_/g, " ").toLowerCase()}
    />
  );
}
