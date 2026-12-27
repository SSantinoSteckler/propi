"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Camera, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import type { z } from "zod";
import { propertySchema } from "../../lib/validation";
import { getProperty, saveProperty, uploadImage, addPropertyImage, removePropertyImage, updatePropertyImage } from "../../services/data";
import { useAuth } from "../auth/AuthProvider";
import { Button, ErrorBox, PageHeading } from "../../components/ui";
import { FormSkeleton } from "../../components/Skeletons";
import { errorMessage, statusLabel } from "../../lib/utils";

type Values = z.infer<typeof propertySchema>;
const numberOrNull = (value: unknown) => value === "" || value == null ? null : Number(value);

export default function ProductEditor() {
  const { id } = useParams<{ id?: string }>();
  const editing = Boolean(id);
  const router = useRouter();
  const { session } = useAuth();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const query = useQuery({ queryKey: ["property", id], queryFn: () => getProperty(id!), enabled: editing });
  const { register, reset, handleSubmit, watch, setValue, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: "", description: "", category: "iphone", brand: "Apple", model: "",
      condition: "nuevo", storage_gb: null, ram_gb: null, battery_health: null,
      power_watts: null, capacity_liters: null, energy_rating: "",
      color_name: "", stock: 1, warranty_months: 0, box_included: true,
      charger_included: false, accessories: "", technical_specs: "",
      price: 0, currency: "USD", status: "borrador",
    },
  });
  useEffect(() => { if (query.data) reset(query.data); }, [query.data, reset]);
  const category = watch("category");
  const condition = watch("condition");
  useEffect(() => {
    if (category !== "iphone" && category !== "celular") {
      setValue("storage_gb", null);
      setValue("ram_gb", null);
      setValue("battery_health", null);
    } else if (condition === "nuevo") setValue("battery_health", null);
    if (category !== "electrodomestico") {
      setValue("power_watts", null);
      setValue("capacity_liters", null);
      setValue("energy_rating", "");
    }
  }, [category, condition, setValue]);

  const input = (name: keyof Values, label: string, options?: { type?: string; placeholder?: string; nullable?: boolean }) => (
    <label>{label}
      <input type={options?.type || "text"} placeholder={options?.placeholder} min={options?.type === "number" ? 0 : undefined}
        {...register(name, options?.nullable ? { setValueAs: numberOrNull } : undefined)} />
      {errors[name] && <small className="field-error">{errors[name]?.message}</small>}
    </label>
  );

  async function submit(values: Values) {
    setBusy(true);
    try {
      const saved = await saveProperty({ ...values, catalog_ready: true }, id);
      await client.invalidateQueries({ queryKey: ["properties"] });
      await client.invalidateQueries({ queryKey: ["property", id] });
      toast.success(values.status === "borrador" ? "Borrador guardado. Pasalo a Disponible cuando quieras mostrarlo en tu catálogo." : "Producto guardado.");
      if (!editing) router.replace(`/dashboard/productos/${saved.id}`);
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setBusy(false); }
  }

  async function images(files: FileList | null) {
    if (!files || !id || !query.data || !session) return;
    if (query.data.images.length + files.length > 15) { toast.error("Podés cargar hasta 15 fotos."); return; }
    setImageBusy(true);
    try {
      for (const [index, file] of Array.from(files).entries()) {
        const path = await uploadImage(file, session.user.id, id);
        try {
          await addPropertyImage({ property_id: id, path, alt: query.data.title,
            position: Math.max(-1, ...query.data.images.map((image) => image.position)) + 1 + index });
        } catch (error) {
          await import("../../lib/supabase").then(({ db }) => db().storage.from("media").remove([path]));
          throw error;
        }
      }
      toast.success("Fotos cargadas.");
    } catch (error) { toast.error(errorMessage(error)); }
    finally {
      setImageBusy(false);
      await client.invalidateQueries({ queryKey: ["property", id] });
      client.invalidateQueries({ queryKey: ["properties"] });
    }
  }

  async function moveImage(index: number, direction: number) {
    const images = query.data?.images || [];
    const current = images[index];
    const other = images[index + direction];
    if (!current || !other) return;
    setImageBusy(true);
    try {
      await updatePropertyImage(current.id, { position: other.position });
      await updatePropertyImage(other.id, { position: current.position });
      await client.invalidateQueries({ queryKey: ["property", id] });
    } catch (error) { toast.error(errorMessage(error)); }
    finally { setImageBusy(false); }
  }

  if (query.isError) return <ErrorBox error={query.error} />;
  return <>
    <Link className="back-link" href="/dashboard/productos"><ArrowLeft size={15} /> Mis productos</Link>
    <PageHeading eyebrow="TU CATÁLOGO" title={editing ? "Editar producto" : "Agregar producto"}
      description="Mostrá precio, estado y detalles claros. Guardá primero para subir las fotos." />
    {query.isLoading ? <FormSkeleton label="Cargando el producto…" fields={6} /> : <form className="form-panel product-editor" onSubmit={handleSubmit(submit, () => toast.error("Revisá los campos marcados."))} noValidate>
      <section><h2>Información principal</h2>
        <div className="form-grid">
          <label>Categoría<select {...register("category")}>
            <option value="iphone">iPhone</option><option value="celular">Otro celular</option>
            <option value="electrodomestico">Electrodoméstico</option><option value="accesorio">Accesorio</option><option value="otro">Otro producto</option>
          </select></label>
          {input("brand", "Marca", { placeholder: "Apple, Samsung, Motorola..." })}
          {input("model", "Modelo", { placeholder: "iPhone 15 Pro" })}
          {input("title", "Título para el catálogo", { placeholder: "iPhone 15 Pro 256 GB Titanio" })}
        </div>
        <label>Descripción<textarea rows={4} placeholder="Contá el estado real, qué incluye y cualquier detalle importante." {...register("description")} />
          {errors.description && <small className="field-error">{errors.description.message}</small>}</label>
      </section>
      <section><h2>Precio y disponibilidad</h2><div className="form-grid">
        {input("price", "Precio", { type: "number" })}
        <label>Moneda<select {...register("currency")}><option value="USD">Dólares (USD)</option><option value="ARS">Pesos (ARS)</option></select></label>
        {input("stock", "Unidades disponibles", { type: "number" })}
        <label>Estado del aviso<select {...register("status")}>
          {Object.entries(statusLabel).filter(([key]) => key !== "alquilada").map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
      </div><p className="form-note">Si no tenés unidades, marcá el aviso como agotado o pausado.</p></section>
      <section><h2>Estado y características</h2><div className="form-grid">
        <label>Condición<select {...register("condition")}><option value="nuevo">Nuevo en caja</option><option value="semitester">Semitester</option><option value="usado">Usado</option><option value="reacondicionado">Reacondicionado</option></select></label>
        {input("color_name", "Color", { placeholder: "Titanio natural" })}
        {(category === "iphone" || category === "celular") && <>
          {input("storage_gb", "Almacenamiento (GB)", { type: "number", nullable: true })}
          {input("ram_gb", "Memoria RAM (GB, opcional)", { type: "number", nullable: true })}
          {condition !== "nuevo" && input("battery_health", "Salud de batería (%), opcional", { type: "number", nullable: true })}
        </>}
        {category === "electrodomestico" && <>
          {input("power_watts", "Potencia (W, opcional)", { type: "number", nullable: true })}
          {input("capacity_liters", "Capacidad (litros, opcional)", { type: "number", nullable: true })}
          {input("energy_rating", "Eficiencia energética", { placeholder: "A, A+, B..." })}
        </>}
        {input("warranty_months", "Garantía (meses)", { type: "number" })}
      </div>
        <div className="product-checks">
          <label className="checkbox-label"><input type="checkbox" {...register("box_included")} /> Incluye caja</label>
          <label className="checkbox-label"><input type="checkbox" {...register("charger_included")} /> Incluye cargador</label>
        </div>
        {input("accessories", "Otros accesorios incluidos", { placeholder: "Cable, funda, manual..." })}
        <label>Ficha técnica y observaciones<textarea rows={4} placeholder="Pantalla, procesador, conectividad, medidas o detalles estéticos." {...register("technical_specs")} /></label>
      </section>
      <section><h2>Fotos del producto</h2><p>Hasta 15 fotos. La primera aparece en el catálogo.</p>
        {editing ? <><label className="upload-zone"><Camera size={28} /><strong>{imageBusy ? "Subiendo fotos..." : "Elegí fotos"}</strong><span>JPG, PNG o WebP · Hasta 8 MB por foto</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={imageBusy} onChange={(e) => { void images(e.target.files); e.target.value = ""; }} /></label>
          <div className="uploaded-grid">{query.data?.images.map((image, index) => <div className="uploaded-item" key={image.id}><div className="uploaded-image">
            {image.url && <img src={image.url} alt={image.alt || "Foto del producto"} />}
            {index === 0 && <span className="cover-label">Portada</span>}
            </div><div className="uploaded-actions"><button type="button" className="icon-btn" aria-label="Mover foto antes" disabled={imageBusy || index === 0} onClick={() => void moveImage(index, -1)}><ChevronLeft size={16} /></button>
            <button type="button" className="icon-btn" aria-label="Mover foto después" disabled={imageBusy || index === (query.data?.images.length || 0) - 1} onClick={() => void moveImage(index, 1)}><ChevronRight size={16} /></button>
            <button type="button" className="icon-btn danger" aria-label="Eliminar foto" disabled={imageBusy} onClick={async () => {
              setImageBusy(true);
              try { await removePropertyImage(image); await client.invalidateQueries({ queryKey: ["property", id] }); }
              catch (error) { toast.error(errorMessage(error)); }
              finally { setImageBusy(false); }
            }}><Trash2 size={16} /></button>
            </div></div>)}</div></> : <div className="notice">Guardá el producto para habilitar las fotos.</div>}
      </section>
      <div className="product-save-bar"><Button type="button" className="btn-outline" busy={busy} onClick={() => { setValue("status", "borrador"); void handleSubmit(submit)(); }}>Guardar borrador</Button>
        <Button type="submit" busy={busy}>Guardar producto</Button></div>
    </form>}
    {editing && <Link className="text-link" href={`/dashboard/productos/${id}/preview`}>Previsualizar ficha <ArrowRight size={15} /></Link>}
  </>;
}
