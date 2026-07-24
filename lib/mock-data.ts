import { Culte, Offrande, Annonce, Membre, Notification } from "./types";

// -----------------------------------------------------------------
// ⚠️ Données fictives. Quand Supabase sera connecté, remplacer ces
// tableaux par des fonctions dans /lib/supabase/*.ts qui font les
// requêtes réelles (voir README.md § "Brancher Supabase").
// -----------------------------------------------------------------

export const cultes: Culte[] = [
  { id: "1", date: "2026-07-19", heure: "09:00", type: "Dimanche", moderateur: "Diacre Kalonji", predicateur: "Pasteur Mbuyi", theme: "La grâce qui restaure", statut: "Terminé" },
  { id: "2", date: "2026-07-22", heure: "18:00", type: "Prière", moderateur: "Sr. Kadima", predicateur: "Pasteur Mbuyi", theme: "Persévérer dans la prière", statut: "Prévu" },
  { id: "3", date: "2026-07-25", heure: "17:00", type: "Jeunesse", moderateur: "Fr. Tshibangu", predicateur: "Evang. Ilunga", theme: "Bâtir sur le roc", statut: "Prévu" },
  { id: "4", date: "2026-07-12", heure: "09:00", type: "Dimanche", moderateur: "Diacre Kalonji", predicateur: "Pasteur Mbuyi", theme: "Marcher par la foi", statut: "Terminé" },
];

export const offrandes: Offrande[] = [
  { id: "1", date: "2026-07-19", type: "Dîme", montant: 420, devise: "USD", methode: "Espèces" },
  { id: "2", date: "2026-07-19", type: "Offrande", montant: 185, devise: "USD", methode: "Mobile Money" },
  { id: "3", date: "2026-07-12", type: "Action de grâce", montant: 96, devise: "USD", methode: "Espèces" },
  { id: "4", date: "2026-07-12", type: "Don spécial", montant: 300, devise: "USD", methode: "Virement" },
];

export const annonces: Annonce[] = [
  { id: "1", titre: "Retraite spirituelle des jeunes", description: "Inscriptions ouvertes jusqu'au 30 juillet, places limitées.", datePublication: "2026-07-20", priorite: "Importante" },
  { id: "2", titre: "Coupure d'eau samedi", description: "Prévoir des bidons pour le nettoyage de la salle avant le culte.", datePublication: "2026-07-21", priorite: "Urgente" },
  { id: "3", titre: "Nouveau groupe de louange", description: "Auditions ouvertes à tous les instrumentistes dimanche prochain.", datePublication: "2026-07-18", priorite: "Normale" },
];

export const membres: Membre[] = [
  { id: "1", nom: "Grace Mbuyi", sexe: "F", telephone: "+243 81 234 5678", ministere: "Louange", dateAdhesion: "2021-03-14", statut: "Actif" },
  { id: "2", nom: "Joseph Kalonji", sexe: "M", telephone: "+243 99 876 5432", ministere: "Diaconat", dateAdhesion: "2018-11-02", statut: "Actif" },
  { id: "3", nom: "Esther Tshibangu", sexe: "F", telephone: "+243 82 345 6789", ministere: "Jeunesse", dateAdhesion: "2023-06-19", statut: "Actif" },
  { id: "4", nom: "Daniel Ilunga", sexe: "M", telephone: "+243 90 111 2233", ministere: "Media", dateAdhesion: "2020-01-08", statut: "Inactif" },
];

export const notifications: Notification[] = [
  { id: "1", texte: "Le culte de dimanche commence dans 2 heures", date: "il y a 5 min", lu: false },
  { id: "2", texte: "Une nouvelle annonce a été publiée", date: "il y a 1 h", lu: false },
  { id: "3", texte: "Les offrandes du jour ont été enregistrées", date: "il y a 3 h", lu: true },
  { id: "4", texte: "Le rapport mensuel est disponible", date: "hier", lu: true },
];

export const weeklyAttendance = [
  { week: "S1", presents: 210 }, { week: "S2", presents: 236 },
  { week: "S3", presents: 198 }, { week: "S4", presents: 254 },
  { week: "S5", presents: 267 }, { week: "S6", presents: 241 },
  { week: "S7", presents: 289 },
];

export const monthlyOfferings = [
  { month: "Fév", montant: 1240 }, { month: "Mar", montant: 1380 },
  { month: "Avr", montant: 1190 }, { month: "Mai", montant: 1520 },
  { month: "Juin", montant: 1610 }, { month: "Juil", montant: 1740 },
];

export const demographics = [
  { name: "Papas", value: 82, color: "#4F6EF7" },
  { name: "Mamans", value: 96, color: "#8B5CF6" },
  { name: "Jeunes", value: 61, color: "#14B8A6" },
  { name: "Enfants", value: 50, color: "#F59E0B" },
];

export const roles = [
  { name: "Administrateur", desc: "Accès complet à tous les modules et paramètres" },
  { name: "Pasteur", desc: "Accès aux cultes, membres, rapports et annonces" },
  { name: "Trésorier", desc: "Accès aux offrandes et rapports financiers" },
  { name: "Secrétaire", desc: "Gestion des membres, cultes et annonces" },
  { name: "Lecteur", desc: "Consultation uniquement, aucune modification" },
];
