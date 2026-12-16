import { buildCollection } from "firecms";

export type AudioDoc = {
  id?: string;
  titre?: string;
  sousTitre?: string;
  section?: string;
  sousCategorie?: string;
  categorie?: string;
  type?: string;
  disponible?: boolean;
  premium?: boolean;
  url?: string;
  assetPath?: string;
};

// sousCategorie -> { section, categorie } (dérivés automatiquement à la sauvegarde)
const GROUPES: Record<string, { section: string; categorie: string }> = {
  confiance: { section: "quotidien", categorie: "Confiance" },
  stress: { section: "quotidien", categorie: "Stress & Blocages" },
  concentration: { section: "quotidien", categorie: "Concentration" },
  avant: { section: "moments", categorie: "Avant" },
  pendant: { section: "moments", categorie: "Pendant" },
  apres: { section: "moments", categorie: "Après" },
  // V2 : nouvelles catégories (« Confiance » et « Concentration » restent
  // séparées en base ; l'appli les réunit dans une seule carte).
  histoires: { section: "quotidien", categorie: "Les petites histoires EquiMood" },
  plusloin: { section: "quotidien", categorie: "Pour aller plus loin" },
};

/**
 * Collection "Audios" (path: audios).
 * - Choisir une catégorie parmi les 8 (5 « À la maison » / Respirer + 3
 *   « En concours »). « Pour aller plus loin » s'affiche depuis l'écran
 *   Respirer (pas de carte dans l'onglet Audios) et reste trouvable par la
 *   recherche.
 * - Déposer un fichier audio (optionnel) -> uploadé dans Storage. Le CHEMIN
 *   du fichier (ex. `audios/respiration.mp3`) est stocké dans `url` — plus de
 *   lien de téléchargement permanent (`storeUrl: false`). L'appli obtient un
 *   lien temporaire signé via la Cloud Function `getAudioUrl`. Laisser vide =
 *   audio « à venir ». Les audios déjà en base gardent leur ancien lien : la
 *   fonction sait lire les deux formats.
 * - `section`, `categorie` et `disponible` sont remplis automatiquement.
 */
export const audiosCollection = buildCollection<AudioDoc>({
  name: "Audios",
  singularName: "Audio",
  path: "audios",
  icon: "Headphones",
  group: "Contenu",
  permissions: () => ({ read: true, edit: true, create: true, delete: true }),
  callbacks: {
    onPreSave: ({ values }) => {
      const g = values.sousCategorie ? GROUPES[values.sousCategorie] : undefined;
      if (g) {
        values.section = g.section;
        values.categorie = g.categorie;
      }
      values.disponible = !!values.url;
      values.premium = !!values.premium;
      return values;
    },
  },
  properties: {
    titre: {
      name: "Titre",
      dataType: "string",
      validation: { required: true },
    },
    sousTitre: {
      name: "Sous-titre",
      description: "Optionnel : court texte affiché sous le titre.",
      dataType: "string",
    },
    sousCategorie: {
      name: "Catégorie",
      dataType: "string",
      validation: { required: true },
      enumValues: {
        confiance: "À la maison · Confiance",
        stress: "À la maison · Stress & Blocages",
        concentration: "À la maison · Concentration",
        avant: "En concours · Avant",
        pendant: "En concours · Pendant",
        apres: "En concours · Après",
        histoires: "À la maison · Les petites histoires EquiMood",
        plusloin: "Respirer · Pour aller plus loin",
      },
    },
    type: {
      name: "Type",
      dataType: "string",
      defaultValue: "audio",
      enumValues: { audio: "Audio", mantra: "Mantra" },
    },
    premium: {
      name: "Premium",
      description:
        "Si activé, l'audio nécessite un abonnement pour être écouté. Désactivé = écoute libre.",
      dataType: "boolean",
      defaultValue: false,
    },
    url: {
      name: "Fichier audio",
      description: "Déposer un MP3. Laisser vide pour un audio « à venir ».",
      dataType: "string",
      storage: {
        storagePath: "audios",
        acceptedFiles: ["audio/*"],
        storeUrl: false, // Chemin seulement, pas de lien permanent.
      },
    },
    disponible: {
      name: "Disponible",
      dataType: "boolean",
      readOnly: true,
      description: "Automatique : vrai si un fichier audio est présent.",
    },
    section: { name: "Section", dataType: "string", readOnly: true },
    categorie: { name: "Libellé catégorie", dataType: "string", readOnly: true },
    assetPath: { name: "Asset local (RN)", dataType: "string", readOnly: true },
  },
});
