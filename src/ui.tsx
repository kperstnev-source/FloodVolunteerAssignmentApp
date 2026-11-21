import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "icon";
}) {
  return <button className={`button button--${variant} ${className}`} {...props} />;
}
export function Heading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h1 className={`heading ${className}`}>{children}</h1>;
}
export function Card(props: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={`card ${props.className || ""}`} />;
}
export function Range(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} type="range" className="range" />;
}
export type IconName =
  | "users"
  | "map"
  | "search"
  | "settings"
  | "pin"
  | "arrow"
  | "check"
  | "plus"
  | "close"
  | "wave"
  | "bell"
  | "chevron"
  | "cross"
  | "fire"
  | "car"
  | "heart"
  | "sliders"
  | "locate";
const paths: Record<IconName, ReactNode> = {
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75" />
      <circle cx="9" cy="7" r="4" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  settings: (
    <>
      <path d="m9 3-.5 2-2 .9-2-.5-2 3.4L4 10.3v2.4l-1.5 1.5 2 3.4 2-.5 2 .9.5 3h5l.5-3 2-.9 2 .5 2-3.4-1.5-1.5v-2.4L21 8.8l-2-3.4-2 .5-2-.9-.5-2Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  arrow: <path d="m14 5-7 7 7 7M7 12h14" />,
  check: <path d="m5 12 4 4L19 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  wave: (
    <>
      <path d="M2 7c3-4 5 4 10 0s7 4 10 0M2 12c3-4 5 4 10 0s7 4 10 0M2 17c3-4 5 4 10 0s7 4 10 0" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      <path d="M12 2V1" />
    </>
  ),
  chevron: <path d="m9 5 7 7-7 7" />,
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z" />,
  fire: (
    <path d="M12 2c2 6-4 7-2 11 3-1 4-3 4-5 6 5 6 13-2 14C3 22 2 13 7 8c0 4 2 4 2 4-1-4 3-6 3-10Z" />
  ),
  car: (
    <>
      <path d="m5 6-2 7v6h3v-3h12v3h3v-6l-2-7ZM3 12h18M7 6V4h10v2M6 15h1m10 0h1" />
    </>
  ),
  heart: (
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
  ),
  sliders: (
    <>
      <path d="M4 7h9m4 0h3M4 17h3m4 0h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
    </>
  ),
};
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
