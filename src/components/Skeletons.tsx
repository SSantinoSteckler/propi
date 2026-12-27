"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";

/** Bloque suelto. Usar dentro de un SkeletonGroup, o `inline` para reemplazar un dato en un texto. */
export function Sk({ w = "100%", h = 12, r, className = "", inline = false }: {
  w?: number | string; h?: number | string; r?: number | string; className?: string; inline?: boolean;
}) {
  return <span aria-hidden="true" className={`sk ${inline ? "sk-inline" : ""} ${className}`} style={{ width: w, height: h, borderRadius: r }} />;
}

/** Anuncia la carga una sola vez y comparte un único brillo entre todos los bloques. */
export function SkeletonGroup({ label = "Cargando…", children, className = "" }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div role="status" className="sk-status">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className={`sk-group ${className}`}>{children}</div>
    </div>
  );
}

const times = (count: number, render: (index: number) => ReactNode) => Array.from({ length: count }, (_, i) => render(i));

const HeadingShape = ({ action = true }: { action?: boolean }) => (
  <div className="page-heading">
    <div className="sk-stack"><Sk w={92} h={8} /><Sk w={210} h={30} /><Sk w="min(320px, 70vw)" h={12} /></div>
    {action && <Sk w={160} h={48} r={8} />}
  </div>
);
const StatsShape = () => (
  <div className="stats-grid">{times(4, (i) => <div className="stat-card sk-stack" key={i}><Sk w="62%" h={10} /><Sk w={58} h={30} /><Sk w="45%" h={8} /></div>)}</div>
);
const RowsShape = ({ rows = 3 }: { rows?: number }) => (
  <div>{times(rows, (i) => <div className="sk-row" key={i}><Sk w={64} h={49} r={6} /><div className="sk-stack"><Sk w={`${68 - i * 9}%`} h={11} /><Sk w={`${40 - i * 5}%`} h={8} /></div><Sk w={52} h={11} /></div>)}</div>
);
const ReviewLinesShape = ({ rows = 2 }: { rows?: number }) => (
  <div>{times(rows, (i) => <div className="sk-row" key={i}><div className="sk-stack"><Sk w={84} h={12} /><Sk w={`${88 - i * 14}%`} h={10} /><Sk w="46%" h={8} /></div></div>)}</div>
);
const ProductsShape = () => (
  <div className="manage-grid">{times(3, (i) => <div className="manage-property" key={i}>
    <Sk h={180} r={0} />
    <div className="manage-info sk-stack"><Sk w="42%" h={20} /><Sk w={`${84 - i * 8}%`} h={12} /><Sk w="58%" h={9} />
      <div className="manage-actions"><Sk w={82} h={37} r={7} /><Sk w={96} h={18} className="sk-end" /></div></div>
  </div>)}</div>
);
const CollectionsShape = () => (
  <div className="collection-grid">{times(2, (i) => <div className="panel collection-card sk-stack" key={i}>
    <div><Sk w={40} h={40} r={10} /><Sk w={76} h={20} r={4} /></div><Sk w={`${58 - i * 10}%`} h={22} /><Sk w="80%" h={11} /><Sk w="34%" h={9} />
    <div className="inline-actions"><Sk w={82} h={37} r={7} /><Sk w={88} h={37} r={7} /></div>
  </div>)}</div>
);
const ReviewsShape = () => (
  <div className="reviews-list">{times(2, (i) => <div className="panel sk-stack" key={i}>
    <div className="review-header"><div className="sk-stack"><Sk w={130} h={13} /><Sk w={190} h={9} /></div><Sk w={92} h={14} /></div>
    <Sk w={`${92 - i * 12}%`} h={12} /><Sk w="55%" h={12} /><Sk w={100} h={37} r={7} />
  </div>)}</div>
);
const FormShape = ({ fields = 4, area = true }: { fields?: number; area?: boolean }) => (
  <div className="form-panel sk-stack sk-form"><Sk w={220} h={22} />
    <div className="form-grid">{times(fields, (i) => <div className="sk-stack" key={i}><Sk w={`${34 + (i % 3) * 7}%`} h={10} /><Sk h={46} r={8} /></div>)}</div>
    {area && <div className="sk-stack"><Sk w={96} h={10} /><Sk h={108} r={8} /></div>}
    <Sk w={170} h={48} r={8} />
  </div>
);
const BillingShape = () => (
  <><div className="billing-grid">{times(2, (i) => <div className="form-panel sk-stack" key={i}><Sk w={110} h={8} /><Sk w={140} h={24} /><Sk w="88%" h={11} /><Sk w="64%" h={11} />
    {i === 1 && <><Sk h={46} r={8} /><Sk w={190} h={48} r={8} /></>}</div>)}</div>
    <div className="form-panel sk-stack"><Sk w={190} h={22} /><Sk h={11} /><Sk w="70%" h={11} /></div></>
);
const bars = [38, 62, 45, 80, 55, 94, 70, 48, 66, 88, 58, 74];
const ChartShape = () => (
  <div className="panel sk-stack"><Sk w={150} h={18} /><Sk w={110} h={10} /><div className="sk-chart">{bars.map((height, i) => <Sk key={i} h={`${height}%`} r="5px 5px 0 0" />)}</div></div>
);
const ProductShape = () => (
  <div className="sk-stack"><Sk w={130} h={11} /><Sk w="min(440px, 80%)" h={34} /><Sk w={190} h={11} /><Sk h="min(480px, 60vw)" r={14} />
    <div className="property-detail-columns"><div className="sk-stack"><Sk w={210} h={22} /><Sk h={12} /><Sk w="94%" h={12} /><Sk w="62%" h={12} /></div><Sk h={230} r={12} /></div></div>
);

export const RowsSkeleton = () => <SkeletonGroup label="Cargando tus productos…"><RowsShape /></SkeletonGroup>;
export const ReviewLinesSkeleton = () => <SkeletonGroup label="Cargando tus reseñas…"><ReviewLinesShape /></SkeletonGroup>;
export const ProductsSkeleton = () => <SkeletonGroup label="Cargando tus productos…"><ProductsShape /></SkeletonGroup>;
export const CollectionsSkeleton = () => <SkeletonGroup label="Cargando tus colecciones…"><CollectionsShape /></SkeletonGroup>;
export const ReviewsSkeleton = () => <SkeletonGroup label="Cargando tus reseñas…"><ReviewsShape /></SkeletonGroup>;
export const BillingSkeleton = () => <SkeletonGroup label="Consultando tu cuenta…"><BillingShape /></SkeletonGroup>;
export const ChartSkeleton = () => <SkeletonGroup label="Cargando tus métricas…"><ChartShape /></SkeletonGroup>;
export const ProductSkeleton = () => <SkeletonGroup label="Cargando el producto…"><ProductShape /></SkeletonGroup>;
export const FormSkeleton = ({ label, fields, area, heading = false }: { label?: string; fields?: number; area?: boolean; heading?: boolean }) =>
  <SkeletonGroup label={label}>{heading && <HeadingShape action={false} />}<FormShape fields={fields} area={area} /></SkeletonGroup>;
export const ChecklistSkeleton = () => (
  <SkeletonGroup label="Cargando tus productos…">{times(3, (i) => <div className="sk-row sk-check" key={i}><Sk w={18} h={18} r={4} /><div className="sk-stack"><Sk w={`${52 - i * 8}%`} h={11} /><Sk w="24%" h={8} /></div></div>)}</SkeletonGroup>
);

/** Anticipa la forma de la vista de destino mientras Next la trae. */
export function DashboardSkeleton() {
  const [section = "", item, sub] = usePathname().replace(/^\/dashboard\/?/, "").split("/");
  let body: ReactNode;
  if (sub === "preview") body = <ProductShape />;
  else if (item && section !== "billing") body = <><HeadingShape action={false} /><FormShape /></>;
  else if (section === "") body = <><HeadingShape /><StatsShape /><div className="dashboard-columns"><div className="panel"><RowsShape /></div><div className="panel"><ReviewLinesShape /></div></div></>;
  else if (section === "productos" || section === "propiedades") body = <><HeadingShape /><div className="list-toolbar"><Sk w="min(380px, 60%)" h={46} r={8} /><Sk w={185} h={46} r={8} /></div><ProductsShape /></>;
  else if (section === "colecciones") body = <><HeadingShape /><CollectionsShape /></>;
  else if (section === "resenas") body = <><HeadingShape /><ReviewsShape /></>;
  else if (section === "estadisticas") body = <><HeadingShape /><StatsShape /><ChartShape /></>;
  else if (section === "billing") body = <><HeadingShape /><BillingShape /></>;
  else body = <><HeadingShape action={false} /><FormShape /></>;
  return <SkeletonGroup label="Cargando página…">{body}</SkeletonGroup>;
}

/** Pantalla completa mientras se comprueba la sesión. */
export function Splash({ children }: { children: ReactNode }) {
  return <div className="splash" role="status"><BrandMark size={60} className="brand-mark-live" /><p>{children}</p></div>;
}
