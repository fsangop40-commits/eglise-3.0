import { createClient } from "@/lib/supabase/client";
import { Culte, Offrande, Annonce, Membre, Presence } from "@/lib/types";

const supabase = createClient();

function hhmm(t: string) {
  return t?.slice(0, 5) ?? t;
}

function mapPresence(row: any): Presence {
  return {
    id: row.id,
    culteId: row.service_id,
    date: row.created_at ?? undefined,
    papas: Number(row.papas ?? 0),
    mamans: Number(row.mamans ?? 0),
    jeunes: Number(row.jeunes ?? 0),
    enfants: Number(row.enfants ?? 0),
    visiteurs: Number(row.visiteurs ?? 0),
  };
}

/* ---------------- Cultes (table: services) ---------------- */

export async function listCultes(): Promise<Culte[]> {
  const { data, error } = await supabase.from("services").select("*").order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    date: r.date,
    heure: hhmm(r.heure),
    type: r.type,
    moderateur: r.moderateur ?? "",
    predicateur: r.predicateur ?? "",
    theme: r.theme,
    verset: r.verset ?? undefined,
    description: r.description ?? undefined,
    statut: r.statut,
  }));
}

export async function createCulte(c: Omit<Culte, "id">): Promise<Culte> {
  const payload = {
    date: c.date,
    heure: c.heure,
    type: c.type,
    moderateur: c.moderateur,
    predicateur: c.predicateur,
    theme: c.theme,
    verset: c.verset,
    description: c.description,
    statut: c.statut,
  };

  const { data, error } = await supabase.from("services").insert(payload).select().single();
  if (error) throw error;
  return { ...c, id: data.id };
}

export async function updateCulte(id: string, c: Omit<Culte, "id">): Promise<Culte> {
  const { data, error } = await supabase
    .from("services")
    .update({
      date: c.date,
      heure: c.heure,
      type: c.type,
      moderateur: c.moderateur,
      predicateur: c.predicateur,
      theme: c.theme,
      verset: c.verset,
      description: c.description,
      statut: c.statut,
    })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return { ...c, id: data.id };
}

export async function updateOffrande(id: string, o: Omit<Offrande, "id">): Promise<Offrande> {
  const payload = {
    date: o.date,
    service_id: o.culteId ?? null,
    type: o.type,
    montant: o.montant,
    devise: o.devise,
    methode: o.methode,
    observations: o.observations,
  };

  const { data, error } = await supabase.from("offerings").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return { ...o, id: data.id };
}

/* ---------------- Offrandes (table: offerings) ---------------- */

export async function listOffrandes(): Promise<Offrande[]> {
  const { data, error } = await supabase.from("offerings").select("*").order("date", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    date: r.date,
    culteId: r.service_id ?? undefined,
    type: r.type,
    montant: Number(r.montant),
    devise: r.devise,
    methode: r.methode,
    observations: r.observations ?? undefined,
  }));
}

export async function createOffrande(o: Omit<Offrande, "id">): Promise<Offrande> {
  const payload = {
    date: o.date,
    service_id: o.culteId ?? null,
    type: o.type,
    montant: o.montant,
    devise: o.devise,
    methode: o.methode,
    observations: o.observations,
  };

  const { data, error } = await supabase.from("offerings").insert(payload).select().single();
  if (error) throw error;
  return { ...o, id: data.id };
}

/* ---------------- Annonces (table: announcements) ---------------- */

export async function listAnnonces(): Promise<Annonce[]> {
  const { data, error } = await supabase.from("announcements").select("*").order("date_publication", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    titre: r.titre,
    description: r.description ?? "",
    datePublication: r.date_publication,
    dateEvenement: r.date_evenement ?? undefined,
    priorite: r.priorite,
    image: r.image ?? undefined,
  }));
}

export async function createAnnonce(a: Omit<Annonce, "id">): Promise<Annonce> {
  const payload = {
    titre: a.titre,
    description: a.description,
    date_publication: a.datePublication,
    date_evenement: a.dateEvenement,
    priorite: a.priorite,
    image: a.image,
  };

  const { data, error } = await supabase.from("announcements").insert(payload).select().single();
  if (error) throw error;
  return { ...a, id: data.id };
}

/* ---------------- Membres (table: members) ---------------- */

export async function listMembres(): Promise<Membre[]> {
  const { data, error } = await supabase.from("members").select("*").order("nom", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    nom: r.nom,
    sexe: r.sexe,
    dateNaissance: r.date_naissance ?? undefined,
    telephone: r.telephone ?? "",
    adresse: r.adresse ?? undefined,
    ministere: r.ministere ?? "",
    dateAdhesion: r.date_adhesion,
    statut: r.statut,
  }));
}

export async function createMembre(m: Omit<Membre, "id">): Promise<Membre> {
  const payload = {
    nom: m.nom,
    sexe: m.sexe,
    date_naissance: m.dateNaissance,
    telephone: m.telephone,
    adresse: m.adresse,
    ministere: m.ministere,
    date_adhesion: m.dateAdhesion,
    statut: m.statut,
  };

  const { data, error } = await supabase.from("members").insert(payload).select().single();
  if (error) throw error;
  return { ...m, id: data.id };
}

export async function updateMembre(id: string, m: Omit<Membre, "id">): Promise<Membre> {
  const payload = {
    nom: m.nom,
    sexe: m.sexe,
    date_naissance: m.dateNaissance,
    telephone: m.telephone,
    adresse: m.adresse,
    ministere: m.ministere,
    date_adhesion: m.dateAdhesion,
    statut: m.statut,
  };

  const { data, error } = await supabase.from("members").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return { ...m, id: data.id };
}

export async function deleteCulte(id: string) {
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteOffrande(id: string) {
  const { error } = await supabase.from("offerings").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteAnnonce(id: string) {
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw error;
}

export async function deleteMembre(id: string) {
  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) throw error;
}

/* ---------------- Présences (table: attendance) ---------------- */

export async function listPresences(): Promise<Presence[]> {
  const { data, error } = await supabase.from("attendance").select("*");
  if (error) throw error;
  return (data ?? []).map(mapPresence);
}

export async function createAttendance(a: {
  culteId: string;
  papas: number;
  mamans: number;
  jeunes: number;
  enfants: number;
  visiteurs: number;
}): Promise<Presence> {
  const { data: service, error: serviceError } = await supabase.from("services").select("id").eq("id", a.culteId).single();
  if (serviceError || !service) throw new Error("Le culte sélectionné n'est pas accessible.");

  const payload = {
    service_id: a.culteId,
    papas: a.papas,
    mamans: a.mamans,
    jeunes: a.jeunes,
    enfants: a.enfants,
    visiteurs: a.visiteurs,
  };

  const { data: existing, error: existingError } = await supabase.from("attendance").select("id").eq("service_id", a.culteId).maybeSingle();
  if (existingError) throw existingError;

  if (existing) {
    const { data, error } = await supabase.from("attendance").update(payload).eq("id", existing.id).select().single();
    if (error) throw error;
    return mapPresence(data);
  }

  const { data, error } = await supabase.from("attendance").insert(payload).select().single();
  if (error) throw error;
  return mapPresence(data);
}

export async function updateAttendance(id: string, values: Omit<Parameters<typeof createAttendance>[0], "culteId">): Promise<Presence> {
  const { data, error } = await supabase.from("attendance").update(values).eq("id", id).select().single();
  if (error) throw error;
  return mapPresence(data);
}

export async function deleteAttendance(id: string) {
  const { error } = await supabase.from("attendance").delete().eq("id", id);
  if (error) throw error;
}
