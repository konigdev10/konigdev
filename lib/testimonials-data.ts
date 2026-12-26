export interface Testimonial {
  id: string;
  order: number;
  authorName: string;
  authorRole: string;
  quote: string;
  projectUrl?: string;
  published: boolean;
}

/**
 * Aucun témoignage fictif n'est inclus par défaut.
 * Ajoutez vos vrais retours clients depuis `/admin` (Supabase).
 */
export const TESTIMONIALS: Testimonial[] = [];
