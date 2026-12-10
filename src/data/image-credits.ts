// Photo credits for every image in public/images (see IMAGES.md). Listed on /credits.
export interface ImageCredit {
  /** Path under public/, e.g. "/images/products/onion.jpg" */
  file: string
  photographer: string
  source: 'Unsplash' | 'Pexels'
  pageUrl: string
}

export const IMAGE_CREDITS: ImageCredit[] = []
