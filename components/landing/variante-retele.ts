// Variantele de rețele din calculatorul de pe landing. Stau aici (nu în componenta client), ca pagina de server
// să le poată folosi la precalculare. Ecou Fest își are publicul pe TikTok, deci TikTok e mereu inclus.
export const VARIANTE_RETELE = [
  { cheie: "tiktok", eticheta: "Doar TikTok", retele: ["tiktok"] },
  { cheie: "tiktok+instagram", eticheta: "TikTok + Instagram", retele: ["tiktok", "instagram"] },
  { cheie: "toate", eticheta: "TikTok + Instagram + YouTube", retele: ["tiktok", "instagram", "youtube"] },
] as const;
