import { buildCollection } from "firecms";

export type VideoDoc = {
  id?: string;
  titre?: string;
  expert?: string;
  sousTitre?: string;
  description?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  createdAt?: Date;
};

/**
 * Collection "Vidéos" (path: videos) -> écran EQUI TV de l'app.
 * - Déposer un fichier MP4 -> uploadé dans Storage. Le CHEMIN du fichier
 *   (ex. `videos/interview.mp4`) est stocké dans `videoUrl` — plus de lien de
 *   téléchargement permanent (`storeUrl: false`). L'appli obtient un lien
 *   temporaire signé via la Cloud Function `getVideoUrl`.
 * - Miniature optionnelle (image) -> `thumbnailUrl` (chemin aussi, lien signé
 *   via `getVideoThumbnailUrls`).
 * - Les vidéos déjà en base gardent leur ancien lien : la fonction sait lire
 *   les deux formats.
 * - `createdAt` est rempli automatiquement à la création (tri du plus récent).
 */
export const videosCollection = buildCollection<VideoDoc>({
  name: "Vidéos",
  singularName: "Vidéo",
  path: "videos",
  icon: "Videocam",
  group: "Contenu",
  permissions: () => ({ read: true, edit: true, create: true, delete: true }),
  callbacks: {
    onPreSave: ({ values }) => {
      if (!values.createdAt) {
        values.createdAt = new Date();
      }
      return values;
    },
  },
  properties: {
    titre: {
      name: "Titre",
      dataType: "string",
      validation: { required: true },
    },
    expert: {
      name: "Expert",
      description: "Nom de l'expert (ex. « Mathilde Level »).",
      dataType: "string",
      validation: { required: true },
    },
    sousTitre: {
      name: "Sous-titre",
      description: "Optionnel — discipline / écurie (ex. « Level Jump »).",
      dataType: "string",
    },
    description: {
      name: "Description",
      dataType: "string",
      multiline: true,
    },
    videoUrl: {
      name: "Fichier vidéo",
      description: "Déposer un MP4. Uploadé dans Storage, lu dans l'app via un lien temporaire.",
      dataType: "string",
      validation: { required: true },
      storage: {
        storagePath: "videos",
        acceptedFiles: ["video/*"],
        storeUrl: false, // Chemin seulement, pas de lien permanent.
      },
    },
    thumbnailUrl: {
      name: "Miniature",
      description: "Image d'aperçu (optionnel).",
      dataType: "string",
      storage: {
        storagePath: "videos/thumbnails",
        acceptedFiles: ["image/*"],
        storeUrl: false, // Chemin seulement, pas de lien permanent.
      },
    },
    createdAt: {
      name: "Ajoutée le",
      dataType: "date",
      readOnly: true,
    },
  },
});
