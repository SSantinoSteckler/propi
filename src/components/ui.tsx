"use client";

import Link from "next/link";
import { ArrowUpRight, Loader2, Plus, SearchX } from "lucide-react";
import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";
import { ProductsSkeleton } from "./Skeletons";
export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Propi, inicio">
      <BrandMark />
      propi<span className="logo-dot">.</span>
    </Link>
  );
}
export function Button({
  children,
  busy,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      {...props}
      disabled={busy || props.disabled}
      aria-busy={busy || undefined}
      className={`btn ${props.className || ""}`}
    >
      {busy ? <Loader2 className="spin" size={17} /> : null}
      {children}
    </button>
  );
}
export function Empty({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <SearchX size={34} />
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export const Loading = ProductsSkeleton;
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function AddLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="btn" href={to}>
      <Plus size={17} />
      {children}
    </Link>
  );
}
export function External({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={15} />
    </a>
  );
}
export function ErrorBox({ error }: { error: unknown }) {
  return (
    <div role="alert" className="notice error">
      {error instanceof Error
        ? error.message
        : "No pudimos cargar los datos. Intentá nuevamente."}
    </div>
  );
}
