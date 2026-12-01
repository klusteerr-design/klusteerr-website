/**
 * ==========================================================================
 * KLUSTEERR PORTFOLIO DATA ARCHITECTURE
 * ==========================================================================
 * Centralized, typed data model for all agency creative work.
 * Supports: Short-Form Video, Long-Form Video, Thumbnails, Website Design,
 * and Motion Graphics across multiple aspect ratios and presentation layouts.
 *
 * NOTE ON PROJECT CLASSIFICATION:
 * - 'client_work': Authenticated project completed for an actual agency client.
 * - 'concept_demo': Studio demonstration concept showcasing pacing, design,
 *   or technical execution without claiming unverified client results.
 * - 'creative_reference': Curated external reference showcasing visual styles
 *   and promotional pacing that inspire Klusteerr's creative direction.
 */

/**
 * PHASE 1: CAFÉ & LOCAL BUSINESS REELS — CREATIVE REFERENCES
 * Exactly 6 curated Instagram Reels demonstrating cinematic visual direction.
 * NOTE: Excludes removed reference DT5dABMgTFC.
 * These are external creative references for visual inspiration only.
 */
export const CREATIVE_REFERENCES = [
  {
    id: 'ref-dg95biuyup9',
    number: '01',
    title: 'Cinematic Reel Reference #01',
    category: 'Café & Local Business Inspiration',
    instagramUrl: 'https://www.instagram.com/reel/DG95bIuyUP9/',
    embedUrl: 'https://www.instagram.com/reel/DG95bIuyUP9/embed/',
    reelId: 'DG95bIuyUP9',
    thumbnail: '/assets/portfolio/reels/reel-01.jpg',
    aspectRatio: '9:16',
    referenceType: 'creative_reference',
    focusArea: 'Atmospheric ambient lighting, speed ramps & focal pulls',
    badgeText: 'CREATIVE REFERENCE',
    glowColor: 'rgba(168, 85, 247, 0.45)', // Purple
    accentClass: 'accent-purple'
  },
  {
    id: 'ref-dnhq21bmp2k',
    number: '02',
    title: 'Cinematic Reel Reference #02',
    category: 'Café & Local Business Inspiration',
    instagramUrl: 'https://www.instagram.com/reel/DNHq21bMp2k/',
    embedUrl: 'https://www.instagram.com/reel/DNHq21bMp2k/embed/',
    reelId: 'DNHq21bMp2k',
    thumbnail: '/assets/portfolio/reels/reel-02.jpg',
    aspectRatio: '9:16',
    referenceType: 'creative_reference',
    focusArea: 'Dynamic beat-matching, macro textures & rhythm pacing',
    badgeText: 'CREATIVE REFERENCE',
    glowColor: 'rgba(0, 217, 255, 0.45)', // Cyan
    accentClass: 'accent-cyan'
  },
  {
    id: 'ref-dfo7ozkkyah',
    number: '03',
    title: 'Cinematic Reel Reference #03',
    category: 'Café & Local Business Inspiration',
    instagramUrl: 'https://www.instagram.com/reel/DfO7oZKKyAh/',
    embedUrl: 'https://www.instagram.com/reel/DfO7oZKKyAh/embed/',
    reelId: 'DfO7oZKKyAh',
    thumbnail: '/assets/portfolio/reels/reel-03.jpg',
    aspectRatio: '9:16',
    referenceType: 'creative_reference',
    focusArea: 'Commercial color grade, warm contrast & pace variation',
    badgeText: 'CREATIVE REFERENCE',
    glowColor: 'rgba(233, 75, 143, 0.45)', // Magenta
    accentClass: 'accent-magenta'
  },
  {
    id: 'ref-dtc7bd8jgrr',
    number: '04',
    title: 'Cinematic Reel Reference #04',
    category: 'Café & Local Business Inspiration',
    instagramUrl: 'https://www.instagram.com/reel/DTc7BD8jGrr/',
    embedUrl: 'https://www.instagram.com/reel/DTc7BD8jGrr/embed/',
    reelId: 'DTc7BD8jGrr',
    thumbnail: '/assets/portfolio/reels/reel-04.jpg',
    aspectRatio: '9:16',
    referenceType: 'creative_reference',
    focusArea: 'Seamless match cuts, continuous flow & spatial depth',
    badgeText: 'CREATIVE REFERENCE',
    glowColor: 'rgba(168, 85, 247, 0.45)', // Purple
    accentClass: 'accent-purple'
  },
  {
    id: 'ref-dk4z5qbyebh',
    number: '05',
    title: 'Cinematic Reel Reference #05',
    category: 'Café & Local Business Inspiration',
    instagramUrl: 'https://www.instagram.com/reel/DK4Z5QByEBh/',
    embedUrl: 'https://www.instagram.com/reel/DK4Z5QByEBh/embed/',
    reelId: 'DK4Z5QByEBh',
    thumbnail: '/assets/portfolio/reels/reel-05.jpg',
    aspectRatio: '9:16',
    referenceType: 'creative_reference',
    focusArea: 'Tactile sound design, micro-interactions & product aura',
    badgeText: 'CREATIVE REFERENCE',
    glowColor: 'rgba(0, 217, 255, 0.45)', // Cyan
    accentClass: 'accent-cyan'
  },
  {
    id: 'ref-dzhqopamdqq',
    number: '06',
    title: 'Cinematic Reel Reference #06',
    category: 'Café & Local Business Inspiration',
    instagramUrl: 'https://www.instagram.com/reel/DZhqoPaMdqQ/',
    embedUrl: 'https://www.instagram.com/reel/DZhqoPaMdqQ/embed/',
    reelId: 'DZhqoPaMdqQ',
    thumbnail: '/assets/portfolio/reels/reel-06.jpg',
    aspectRatio: '9:16',
    referenceType: 'creative_reference',
    focusArea: 'High-energy 3-second hook & modern editorial aesthetics',
    badgeText: 'CREATIVE REFERENCE',
    glowColor: 'rgba(233, 75, 143, 0.45)', // Magenta
    accentClass: 'accent-magenta'
  }
];

export const SHORT_FILM_PROJECT = {
  id: 'short-film-unknown',
  title: 'UNKNOWN',
  category: 'short-film',
  categoryLabel: 'Original Klusteerr Production',
  productionStatus: 'Completed',
  thumbnailSrc: '/assets/portfolio/unknown-short-film-thumbnail.jpg',
  thumbnailFallback: '/assets/portfolio/media_1795971946020_9e2a5edf.jpg',
  aspectRatio: '16:9',
  videoSourceUrl: 'https://drive.google.com/file/d/1mOx35fzXwlKCDUNFUz5hct8LseKYgmel/view?usp=sharing',
  embedUrl: 'https://drive.google.com/file/d/1mOx35fzXwlKCDUNFUz5hct8LseKYgmel/preview',
  tagline: 'A Short Film • Unknown',
  description: 'An original cinematic short-film project by Klusteerr exploring narrative suspense, psychological tension, atmospheric lighting, and high-impact sound design.',
  deliverables: [
    'Cinematic 16:9 Narrative Edit',
    'Atmospheric Mood Color Grading',
    'Dynamic Foley & Suspense Sound Design',
    'Original Key Art & Poster Design'
  ],
  conceptNote: 'Completed original short film production. Master stream available via Google Drive.'
};

/**
 * PHASE 2: VFX & MOTION GRAPHICS
 * Original Adobe After Effects export project.
 */
export const VFX_PROJECTS = [
  {
    id: 'vfx-project-01',
    title: 'VFX & Motion Graphics Project 01',
    category: 'Adobe After Effects',
    categoryLabel: 'Adobe After Effects',
    mediaType: 'video',
    mediaSrc: '/assets/portfolio/vfx/vfx-project-01.mp4',
    posterSrc: '/assets/portfolio/vfx/vfx-project-01-poster.jpg',
    posterWebp: '/assets/portfolio/vfx/vfx-project-01-poster.webp',
    aspectRatio: '16:9',
    description: 'Dynamic visual effects and motion design composition featuring multi-layer kinetic compositing and atmospheric lighting depth.',
    technologies: ['Adobe After Effects', 'Trapcode', 'Optical Flares'],
    creativeProcess: 'Layered particle simulations, spatial depth styling, and audio-synchronized kinetic timing.',
    projectType: 'original_work',
    badgeText: 'ADOBE AFTER EFFECTS',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    accentClass: 'accent-purple'
  },
  {
    id: 'vfx-project-03',
    title: 'VFX & Motion Graphics Project 03',
    category: 'Adobe After Effects',
    categoryLabel: 'Adobe After Effects',
    mediaType: 'video',
    mediaSrc: '/assets/portfolio/vfx/vfx-project-03.mp4',
    posterSrc: '/assets/portfolio/vfx/vfx-project-03-poster.jpg',
    posterWebp: '/assets/portfolio/vfx/vfx-project-03-poster.webp',
    aspectRatio: '16:9',
    description: 'High-impact commercial brand intro showcasing rapid kinetic typography, liquid displacement, and dynamic particle bursts.',
    technologies: ['Adobe After Effects', 'Motion Compositing', 'Kinetic Typography'],
    creativeProcess: 'Precision camera velocity matching, typography masking, and cinematic sound-fx synchronization.',
    projectType: 'original_work',
    badgeText: 'ADOBE AFTER EFFECTS',
    glowColor: 'rgba(0, 217, 255, 0.45)',
    accentClass: 'accent-cyan'
  }
];

export function getCreativeReferences() {
  return [...CREATIVE_REFERENCES];
}

export const PORTFOLIO_CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'short-form', label: 'Short Form' },
  { id: 'long-form', label: 'Long Form' },
  { id: 'thumbnails', label: 'Thumbnails' },
  { id: 'website-design', label: 'Website Design' },
  { id: 'motion-graphics', label: 'Motion Graphics' }
];

export const PORTFOLIO_ITEMS = [
  // 1. SHORT-FORM VIDEO (9:16 Smartphone Presentation Frame)
  {
    id: 'short-form-ali-abdaal-style',
    title: 'Ali Abdaal Style Retainer',
    category: 'short-form',
    categoryLabel: 'Short Form',
    mediaType: 'video',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-man-holding-a-video-camera-in-a-studio-41852-large.mp4',
    posterSrc: '',
    aspectRatio: '9:16',
    layoutStyle: 'smartphone',
    description: 'High-retention edits designed for massive creator audience growth.',
    creativeBrief: 'Demonstration of rapid visual pacing, punchy typography, zoom-cuts, and audio leveling modeled after top-tier educational creators.',
    technologies: ['Premiere Pro', 'After Effects', 'CapCut Pro'],
    deliverables: [
      '9:16 Vertical Video Master',
      'Kinetic Subtitles & Highlight Styling',
      'Curated Sound Effects & B-Roll Library'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Studio demonstration concept showing high-retention pacing and dynamic captions.',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    metrics: null
  },
  {
    id: 'short-form-interactive-tiktok',
    title: 'Interactive Hook System',
    category: 'short-form',
    categoryLabel: 'Short Form',
    mediaType: 'video',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4',
    posterSrc: '',
    aspectRatio: '9:16',
    layoutStyle: 'smartphone',
    description: 'Cinematic transitions and sound design that hook viewers in the first 3 seconds.',
    creativeBrief: 'Optimized for first-3-second retention hooks on TikTok and YouTube Shorts, leveraging sound effects and visual pattern interrupts.',
    technologies: ['Premiere Pro', 'Audition', 'DaVinci Resolve'],
    deliverables: [
      '3x Hook Variations for A/B Testing',
      'Native Vertical 1080x1920 Master',
      'Platform Safe-Zone Compliance Verification'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Short-form pacing demo focusing on 3-second hook retention and visual stimulation.',
    glowColor: 'rgba(233, 75, 143, 0.45)',
    metrics: null
  },

  // 2. LONG-FORM VIDEO (16:9 Cinematic Widescreen Frame)
  {
    id: 'long-form-creator-documentary',
    title: 'Creator Documentary Series',
    category: 'long-form',
    categoryLabel: 'Long Form',
    mediaType: 'video',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-light-streaks-of-digital-information-41595-large.mp4',
    posterSrc: '',
    aspectRatio: '16:9',
    layoutStyle: 'cinematic',
    description: 'Engaging storytelling and premium pacing for episodic video series.',
    creativeBrief: 'Narrative arc structuring for 15-30 minute long-form YouTube episodes. Seamless A-roll to B-roll blending, chapter design, and dialogue EQ.',
    technologies: ['Premiere Pro', 'After Effects', 'iZotope RX'],
    deliverables: [
      'Master 4K YouTube Edit',
      'Custom Chapter Marker Graphics',
      'Professional Audio Leveling & SFX Pacing'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Long-form pacing demonstration featuring narrative structure and seamless transitions.',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    metrics: null
  },
  {
    id: 'long-form-podcast-masterclass',
    title: 'Educational Deep Dive & Studio Multi-Cam',
    category: 'long-form',
    categoryLabel: 'Long Form',
    mediaType: 'video',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-man-holding-a-video-camera-in-a-studio-41852-large.mp4',
    posterSrc: '',
    aspectRatio: '16:9',
    layoutStyle: 'cinematic',
    description: 'Dynamic camera switching, lower thirds, and chapter hooks for podcasts and technical interviews.',
    creativeBrief: 'Pacing multi-camera interviews with automated active speaker cuts, visual quote popups, and high-fidelity sound clarity.',
    technologies: ['Premiere Pro Multi-Cam', 'DaVinci Fairlight', 'After Effects'],
    deliverables: [
      'Full Multi-Cam Episode Master',
      'Motion Lower Thirds & Keyframe Graphics',
      'Audio De-Essing, Noise Reduction & Master'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Long-form multi-cam studio demo demonstrating seamless angle switching and clear speech focus.',
    glowColor: 'rgba(0, 217, 255, 0.45)',
    metrics: null
  },

  // 3. THUMBNAIL DESIGN (16:9 Responsive Image Gallery with Click-to-Expand)
  {
    id: 'thumbnails-project-04',
    title: 'Thumbnail Design 04',
    category: 'thumbnails',
    categoryLabel: 'Thumbnails',
    mediaType: 'image',
    mediaSrc: '/assets/portfolio/thumbnails/thumbnail-04.jpg',
    highResSrc: '/assets/portfolio/thumbnails/thumbnail-04.jpg',
    posterSrc: '/assets/portfolio/thumbnails/thumbnail-04.jpg',
    aspectRatio: '16:9',
    layoutStyle: 'thumbnail_grid',
    description: 'High-contrast graphic composition featuring subject isolation, facial color grading, and visual depth.',
    creativeBrief: 'High-contrast subject isolation, facial grading, and visual depth.',
    technologies: ['Photoshop', 'Lightroom'],
    deliverables: [
      '16:9 Master Concept Thumbnail',
      'High-Resolution Master File'
    ],
    projectType: 'original_production',
    conceptNote: 'Original 16:9 thumbnail design concept.',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    metrics: null
  },

  // 4. WEBSITE DESIGN (Browser Frame Mockup with Desktop & Mobile Views)
  {
    id: 'website-creator-portfolio-experience',
    title: 'Klusteerr Agency Web Experience',
    category: 'website-design',
    categoryLabel: 'Website Design',
    mediaType: 'interactive',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-technological-network-connections-background-41589-large.mp4',
    posterSrc: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    aspectRatio: 'browser',
    layoutStyle: 'browser',
    siteUrl: 'https://klusteerr.com',
    description: 'Bespoke high-performance web experience crafted with dark luxury glassmorphism, fluid micro-interactions, and sub-second load times.',
    creativeBrief: 'Ultra-fast single-page web architecture featuring dark luxury glassmorphism, fluid responsive layouts, and zero-framework performance.',
    technologies: ['Vite', 'Vanilla JavaScript (ES Modules)', 'CSS Custom Properties', 'Supabase BaaS'],
    deliverables: [
      'Responsive Web Architecture (Mobile, Tablet, Desktop)',
      'Custom 3D Fluid Micro-Interactions & Transitions',
      'SEO Metadata & Sub-Second Core Web Vitals (< 130ms build)'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Interactive web architecture demo showcasing ultra-fast responsive design and glass styling.',
    glowColor: 'rgba(0, 217, 255, 0.45)',
    metrics: null
  },
  {
    id: 'website-personal-brand-platform',
    title: 'High-Ticket Personal Brand Portal',
    category: 'website-design',
    categoryLabel: 'Website Design',
    mediaType: 'interactive',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-light-streaks-of-digital-information-41595-large.mp4',
    posterSrc: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
    aspectRatio: 'browser',
    layoutStyle: 'browser',
    siteUrl: 'https://demo.klusteerr.com/creator-portal',
    description: 'High-conversion personal brand landing platform with integrated lead capture and media kit presentation.',
    creativeBrief: 'Designed for elite creators to sell digital products, course communities, and premium sponsorships with credibility.',
    technologies: ['HTML5 Semantic Web', 'Modular CSS3 Glass System', 'Vite', 'PostgreSQL RLS'],
    deliverables: [
      'High-Conversion Landing Funnel',
      'Interactive Media Kit & Sponsor Deck View',
      'Secure Lead Capture Architecture'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Concept demonstration of personal brand conversion layout with media kit showcase.',
    glowColor: 'rgba(168, 85, 247, 0.45)',
    metrics: null
  },

  // 5. MOTION GRAPHICS (Cinematic Motion Showcase)
  {
    id: 'motion-cyberpunk-opener',
    title: 'Cyberpunk 3D Brand Opener',
    category: 'motion-graphics',
    categoryLabel: 'Motion Graphics',
    mediaType: 'video',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-technological-network-connections-background-41589-large.mp4',
    posterSrc: '',
    aspectRatio: '16:9',
    layoutStyle: 'motion',
    description: 'Dynamic 3D assets and animated intros for cutting-edge digital spaces.',
    creativeBrief: 'Visual identity motion system incorporating neon chromatic styling, kinetic camera paths, and futuristic soundscapes.',
    technologies: ['After Effects', 'Blender 3D', 'Cinema 4D', 'Trapcode Particular'],
    deliverables: [
      '10-Second 4K Brand Opener',
      'Transparent Alpha Stinger Transition',
      'Logo Animation Package'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Studio motion demonstration showcasing 3D typography and kinetic graphics.',
    glowColor: 'rgba(0, 217, 255, 0.45)',
    metrics: null
  },
  {
    id: 'motion-kinetic-typography-system',
    title: 'Kinetic Typography & Lower Thirds',
    category: 'motion-graphics',
    categoryLabel: 'Motion Graphics',
    mediaType: 'video',
    mediaSrc: 'https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-camera-lens-41712-large.mp4',
    posterSrc: '',
    aspectRatio: '16:9',
    layoutStyle: 'motion',
    description: 'Bespoke animated text templates, callout graphics, and stream overlay graphics packages.',
    creativeBrief: 'Modular MOGRT motion graphic templates allowing video editors to apply consistent brand graphics in seconds.',
    technologies: ['After Effects MOGRT', 'Illustrator', 'Adobe Media Encoder'],
    deliverables: [
      'Full MOGRT Package for Premiere Pro',
      'Lower Thirds & Social Callout Animations',
      'Sound-Matched Audio FX Layer'
    ],
    projectType: 'concept_demo',
    conceptNote: 'Motion graphics demonstration showing kinetic typography and MOGRT packaging.',
    glowColor: 'rgba(233, 75, 143, 0.45)',
    metrics: null
  }
];

/**
 * Filter items by category ID
 * @param {string} categoryId 
 * @returns {PortfolioItem[]}
 */
export function getPortfolioItemsByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') {
    return [...PORTFOLIO_ITEMS];
  }
  return PORTFOLIO_ITEMS.filter(item => item.category === categoryId);
}

/**
 * Retrieve item by ID
 * @param {string} id 
 * @returns {PortfolioItem|undefined}
 */
export function getPortfolioItemById(id) {
  return PORTFOLIO_ITEMS.find(item => item.id === id);
}
