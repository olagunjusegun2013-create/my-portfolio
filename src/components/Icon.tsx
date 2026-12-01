interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className = 'ic' }: IconProps) {
  const href = name.startsWith('#') ? name : `#${name}`;
  return (
    <svg className={className} aria-hidden="true">
      <use href={href} />
    </svg>
  );
}
