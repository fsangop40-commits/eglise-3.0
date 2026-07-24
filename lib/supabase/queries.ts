import { createClient } from "@/lib/supabase/client";
import { Culte, Offrande, Annonce, Membre } from "@/lib/types";

const supabase = createClient();

function hhmm(t: string) {
  return t?.slice(0, 5) ?? t;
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
  const { data, error } = await supabase
    .from("services")
    .insert({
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
    .select()
    .single();
  if (error) throw error;
  return { ...c, id: data.id };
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
  const { data, error } = await supabase
    .from("offerings")
    .insert({
      date: o.date,
      service_id: o.culteId ?? null,
      type: o.type,
      montant: o.montant,
      devise: o.devise,
      methode: o.methode,
      observations: o.observations,
    })
    .select()
    .single();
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
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      titre: a.titre,
      description: a.description,
      date_publication: a.datePublication,
      date_evenement: a.dateEvenement,
      priorite: a.priorite,
      image: a.image,
    })
    .select()
    .single();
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
  const { data, error } = await supabase
    .from("members")
    .insert({
      nom: m.nom,
      sexe: m.sexe,
      date_naissance: m.dateNaissance,
      telephone: m.telephone,
      adresse: m.adresse,
      ministere: m.ministere,
      date_adhesion: m.dateAdhesion,
      statut: m.statut,
    })
    .select()
    .single();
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

export async function createAttendance(a: {
  culteId: string;
  papas: number;
  mamans: number;
  jeunes: number;
  enfants: number;
  visiteurs: number;
}) {
  const { error } = await supabase.from("attendance").insert({
    service_id: a.culteId,
    papas: a.papas,
    mamans: a.mamans,
    jeunes: a.jeunes,
    enfants: a.enfants,
    visiteurs: a.visiteurs,
  });
  if (error) throw error;
}
