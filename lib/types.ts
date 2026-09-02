export type CulteStatut = "Prévu" | "En cours" | "Terminé";
export type CulteType = "Dimanche" | "Prière" | "Jeunesse" | "Veillée";

export interface Culte {
  id: string;
  date: string; // ISO
  heure: string;
  type: CulteType;
  moderateur: string;
  predicateur: string;
  theme: string;
  verset?: string;
  description?: string;
  statut: CulteStatut;
}

export interface Presence {
  id: string;
  culteId: string;
  date?: string;
  papas: number;
  mamans: number;
  jeunes: number;
  enfants: number;
  visiteurs: number;
}

export type OffrandeType = "Offrande" | "Dîme" | "Action de grâce" | "Don spécial";
export type MethodePaiement = "Espèces" | "Mobile Money" | "Carte" | "Virement";

export interface Offrande {
  id: string;
  date: string;
  culteId?: string;
  type: OffrandeType;
  montant: number;
  devise: string;
  methode: MethodePaiement;
  observations?: string;
}

export type Priorite = "Normale" | "Importante" | "Urgente";

export interface Annonce {
  id: string;
  titre: string;
  description: string;
  datePublication: string;
  dateEvenement?: string;
  priorite: Priorite;
  image?: string;
}

export type StatutMembre = "Actif" | "Inactif";

export interface Membre {
  id: string;
  nom: string;
  sexe: "M" | "F";
  dateNaissance?: string;
  telephone: string;
  adresse?: string;
  ministere: string;
  dateAdhesion: string;
  statut: StatutMembre;
}

export type Role = "Administrateur" | "Pasteur" | "Trésorier" | "Secrétaire" | "Lecteur";

export interface Notification {
  id: string;
  texte: string;
  date: string;
  lu: boolean;
}
