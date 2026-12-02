/*
 * ЕДИНЫЙ КАТАЛОГ ВИДЕО — используется и на index.html, и на upwork.html.
 *
 * Чтобы добавить ролик, скопируй любой объект и поменяй поля:
 *   id         — ID ролика на YouTube (то, что после "v=" или после "/shorts/")
 *   format     — "h" (горизонтальное 16:9) или "v" (вертикальное 9:16 Shorts/Reels)
 *   duration   — длительность, например "1:04"
 *   categories — любые из: "youtube", "reels", "commercial", "cinematic"
 *   title/desc — тексты на английском (en) и русском (ru)
 *   tags       — короткие метки на карточке
 */
window.VIDEOS = [
  {
    id: "khXdOyKE-Cg",
    format: "h",
    duration: "4:34",
    categories: ["youtube"],
    title: {
      en: "Educational Video for an English Teacher",
      ru: "Обучающее видео для преподавателя английского"
    },
    desc: {
      en: "Long-form talking-head lesson with clean storytelling, on-screen text and pacing that keeps viewers watching.",
      ru: "Long-form урок в формате talking-head: чистый сторителлинг, текст на экране и темп, который удерживает зрителя."
    },
    tags: ["Long-form", "Talking-head", "Education"]
  },
  {
    id: "hK5Me1OSZwM",
    format: "h",
    duration: "1:00",
    categories: ["commercial"],
    title: {
      en: "High-Energy Promo | FSCR Community",
      ru: "Энергичное промо | FSCR Community"
    },
    desc: {
      en: "Hype promo for a creator community: fast rhythmic cuts, punchy sound design and motion accents.",
      ru: "Хайп-промо для комьюнити: быстрые ритмичные склейки, плотный саунд-дизайн и моушн-акценты."
    },
    tags: ["Promo", "YouTube Ads", "Rhythmic cuts"]
  },
  {
    id: "iNIK9xFXIeU",
    format: "h",
    duration: "0:56",
    categories: ["commercial", "cinematic"],
    title: {
      en: "Dynamic Commercial for a KIA Dealership",
      ru: "Динамичная реклама для дилерского центра KIA"
    },
    desc: {
      en: "Automotive brand ad with drone shots, speed ramps and tight audio sync with SFX.",
      ru: "Авто-реклама с дрон-кадрами, speed-рампами и точной синхронизацией с музыкой и SFX."
    },
    tags: ["Commercial", "Automotive", "Speed ramps"]
  },
  {
    id: "fkMmVGlvViY",
    format: "h",
    duration: "0:56",
    categories: ["cinematic"],
    title: {
      en: "Dynamic Aerial Travel Edit",
      ru: "Динамичный тревел-эдит с аэросъёмкой"
    },
    desc: {
      en: "Drone & FPV footage cut into a smooth travel piece with color grading and ambient sound design.",
      ru: "Дрон и FPV-кадры в плавном тревел-ролике с цветокоррекцией и атмосферным саунд-дизайном."
    },
    tags: ["Drone / FPV", "Travel", "Color grading"]
  },
  {
    id: "sXevumYhdWw",
    format: "h",
    duration: "1:16",
    categories: ["cinematic"],
    title: {
      en: "Memories in Hawaii | Cinematic Travel & Event Film",
      ru: "Memories in Hawaii | Кинематографичный тревел и ивент"
    },
    desc: {
      en: "Emotional storytelling for travel, lifestyle and event recaps — pacing that feels like a memory.",
      ru: "Эмоциональный сторителлинг для тревела, лайфстайла и ивентов — темп, который ощущается как воспоминание."
    },
    tags: ["Cinematic", "Lifestyle", "Event recap"]
  },
  {
    id: "P_P54TPu41A",
    format: "h",
    duration: "1:54",
    categories: ["cinematic"],
    title: {
      en: "Dance Movie — Natali",
      ru: "Dance Movie — Natali"
    },
    desc: {
      en: "Music & dance edit: beat-synced cutting, VFX touches and creative color correction.",
      ru: "Музыкальный танцевальный эдит: монтаж в бит, VFX-акценты и креативная цветокоррекция."
    },
    tags: ["Music video", "Dance", "VFX"]
  },
  {
    id: "alG0-709Irg",
    format: "v",
    duration: "1:04",
    categories: ["reels"],
    title: {
      en: "Motion Graphics & VFX Showcase",
      ru: "Шоукейс моушн-графики и VFX"
    },
    desc: {
      en: "High-retention vertical edit with heavy motion graphics, kinetic typography and VFX.",
      ru: "Вертикальный эдит с высоким удержанием: плотная моушн-графика, кинетическая типографика и VFX."
    },
    tags: ["Shorts", "Motion", "VFX"]
  },
  {
    id: "ClZuS184tF0",
    format: "v",
    duration: "0:26",
    categories: ["reels", "commercial"],
    title: {
      en: "Course Announcement Promo",
      ru: "Промо анонса курса"
    },
    desc: {
      en: "Vertical launch promo for a course — dynamic editing and motion design built for Reels & Shorts.",
      ru: "Вертикальное промо запуска курса — динамичный монтаж и моушн-дизайн под Reels и Shorts."
    },
    tags: ["Reels ad", "Launch", "Motion design"]
  }
];
