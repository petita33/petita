import type { MetadataRoute } from "next";
import { hrefAnnonce } from "@/lib/annonces";
import { lireAnnonces } from "@/lib/annonces-store";

const URL_SITE = "https://atelier-petita.fr";

// Rendu à chaque requête, et surtout pas prérendu : Vercel sert un sitemap
// prérendu comme un fichier statique, que ni `revalidate` ni `revalidatePath`
// ne rafraîchissent. Il restait figé au dernier déploiement et annonçait à
// Google des annonces supprimées (404) ou renommées (308). Le catalogue vient
// du cache invalidé par l'admin : cela ne coûte pas une lecture de R2 par visite.
export const dynamic = "force-dynamic";

function url(chemin: string) {
  return new URL(chemin, URL_SITE).toString();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const annonces = await lireAnnonces();

  const pages: MetadataRoute.Sitemap = [
    {
      url: url("/"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: url("/luminaires/en-vente"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: url("/meubles/en-vente"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: url("/en-cours"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: url("/chez-vous"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/luminaires/vendus"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/meubles/vendus"),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: url("/apropos"),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: url("/contact"),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: url("/mentions-legales"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: url("/politique-confidentialite"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: url("/cgu-cgv"),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  const pagesAnnonces: MetadataRoute.Sitemap = annonces.map((annonce) => {
    // Une pièce vendue, qu'elle soit en galerie ou photographiée chez son
    // propriétaire, ne bougera plus.
    const vendue =
      annonce.categorie.endsWith("-vendus") || annonce.categorie === "chez-vous";

    return {
      url: url(hrefAnnonce(annonce)),
      lastModified: annonce.modifieLe,
      changeFrequency: vendue ? "yearly" : "weekly",
      priority: vendue ? 0.5 : 0.8,
      images: annonce.images,
    };
  });

  return [...pages, ...pagesAnnonces];
}
