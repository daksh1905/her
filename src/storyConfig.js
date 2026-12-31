/**
 * Easy customization file — edit names, messages, photos, and optional music here!
 */
export const STORY_CONFIG = {
  // Couple names (displayed on the welcome arch, finale & letter)
  girlName: 'My Love',
  boyName: 'Yours Forever',
  welcomeTitle: 'My Love & Me',
  welcomeSubtitle: 'Welcome',
  year: '2027',

  // Optional custom MP3 path (e.g. '/music.mp3' after dropping into public/music.mp3).
  // Leave blank to use the built-in soft romantic music-box soundtrack.
  musicUrl: '',

  // 6 Photo Gallery frames (4 across back wall + 1 left wall + 1 right wall).
  // Drop matching files into `public/photos/` to automatically replace the sample artwork!
  photos: [
    {
      id: 'photo1',
      src: './photos/photo1.jpeg',
      title: 'The Day Everything Changed',
      subtitle: 'My favorite hello',
      palette: ['#ff7eb3', '#7f53ac', '#2b1055'],
      symbol: 'heart',
    },
    {
      id: 'photo2',
      src: './photos/photo2.jpg',
      title: 'Your Beautiful Smile',
      subtitle: 'The brightest thing in my world',
      palette: ['#ff9a8b', '#ff6a88', '#3e1e68'],
      symbol: 'sparkles',
    },
    {
      id: 'photo3',
      src: './photos/photo3.jpg',
      title: 'Our Silly Moments',
      subtitle: 'Laughing till it hurts',
      palette: ['#a18cd1', '#fbc2eb', '#2a1a4e'],
      symbol: 'stars',
    },
    {
      id: 'photo4',
      src: './photos/photo4.jpg',
      title: 'Late Night Talks',
      subtitle: 'Every minute feels like magic',
      palette: ['#4facfe', '#764ba2', '#191338'],
      symbol: 'moon',
    },
    {
      id: 'photo5',
      src: './photos/photo5.jpg',
      title: 'Hand in Hand',
      subtitle: 'My safest place is beside you',
      palette: ['#fa709a', '#fee140', '#3d1c47'],
      symbol: 'ring',
    },
    {
      id: 'photo6',
      src: './photos/photo6.jpg',
      title: 'To Many More Years',
      subtitle: 'Always choosing you',
      palette: ['#f857a6', '#ff5858', '#2c0f38'],
      symbol: 'infinity',
    },
  ],

  // 7 story chapters matching each scene on the island.
  // `scrollStart` and `scrollEnd` map across the 0 -> 1 timeline.
  chapters: [
    {
      id: 'pier',
      label: 'Welcome',
      shortLabel: 'Pier',
      eyebrow: 'Chapter I · Welcome',
      title: 'A Little World Just For You',
      message:
        'Before 2027 begins, come take a quiet walk with me through a tiny island I made only for you. Every light here is a thank you for being in my life.',
      actionLabel: 'Begin Our Walk',
      targetProgress: 0.145,
      scrollStart: 0.0,
      scrollEnd: 0.14,
    },
    {
      id: 'gallery',
      label: 'Our Gallery',
      shortLabel: 'Gallery',
      eyebrow: 'Chapter II · Our Gallery',
      title: 'Every Memory With You',
      message:
        'Inside this room are all the little moments that still make my heart race. No matter how messy things get, you are always the best part of my story.',
      actionLabel: 'Explore the Gallery',
      targetProgress: 0.29,
      scrollStart: 0.14,
      scrollEnd: 0.30,
    },
    {
      id: 'yacht',
      label: 'Ocean Pier',
      shortLabel: 'Yacht',
      eyebrow: 'Chapter III · Under the Moon',
      title: 'I’m Really Sorry, My Love',
      message:
        'I know I mess up. I know I end up making you sad sometimes, and honestly I feel like a bad person whenever I’m the reason your smile fades. I never want to hurt you — I’m truly sorry for every single time I let you down.',
      actionLabel: 'Sit With Me',
      targetProgress: 0.445,
      scrollStart: 0.30,
      scrollEnd: 0.46,
    },
    {
      id: 'dance',
      label: 'Dance Floor',
      shortLabel: 'Dance',
      eyebrow: 'Chapter IV · Dance With Me?',
      title: 'One Dance Before Midnight',
      message:
        'If I could turn back every argument, I’d replace it with holding your hand right here and watching you spin under the lights. You look breathtaking every single time.',
      actionLabel: 'Spin Her Around',
      targetProgress: 0.59,
      scrollStart: 0.46,
      scrollEnd: 0.61,
    },
    {
      id: 'ferris',
      label: 'Ferris Wheel',
      shortLabel: 'Wheel',
      eyebrow: 'Chapter V · Above the Stars',
      title: 'Watching 2027 Light Up',
      message:
        'From up here, everything looks quiet and small — except how deeply I love you. Even when I’m imperfect and stubborn, loving you is the truest thing I know.',
      actionLabel: 'Launch Fireworks',
      targetProgress: 0.74,
      scrollStart: 0.61,
      scrollEnd: 0.75,
    },
    {
      id: 'heart',
      label: 'The Heart',
      shortLabel: 'Heart',
      eyebrow: 'Chapter VI · Our Promise',
      title: 'You Light Up Everything',
      message:
        'Step inside with me. Even on the days I don’t deserve your patience, you stay and bring warmth into my world. I promise to try harder, listen better, and protect your smile in 2027.',
      actionLabel: 'Light Up Our Heart',
      targetProgress: 0.875,
      scrollStart: 0.75,
      scrollEnd: 0.89,
    },
    {
      id: 'finale',
      label: '2027',
      shortLabel: 'Finale',
      eyebrow: 'Happy New Year 2027',
      title: 'I’m Sorry… And I Love You',
      message:
        'Happy New Year 2027, my love. I’m sorry for making you sad — I know I’m flawed, and I hate myself whenever I hurt you. Thank you for loving me anyway. I love you more than words can hold. ♥',
      actionLabel: 'Read My Letter',
      targetProgress: 1.0,
      scrollStart: 0.89,
      scrollEnd: 1.0,
    },
  ],

  // Full heartfelt letter shown when clicking "Read My Letter" in the finale
  letter: {
    salutation: 'My Dearest Love,',
    paragraphs: [
      'As we step into 2027, I just wanted to stop everything for a minute and build a little place where you can feel how deeply special you are to me.',
      'I know I’m not perfect. I mess up, I get things wrong, and sometimes I end up making the person I love the most feel sad. Whenever I realize I hurt you, it breaks me — I know I can be a bad person in those moments, and I am genuinely, deeply sorry from the bottom of my heart.',
      'Yet even after all of that, my heart still beats only for you. Your laugh, your kindness, the way you care — you mean the entire world to me.',
      'In 2027, I don’t just want to say I love you. I want to show it — in how patiently I listen, how gently I hold you, and how hard I try to give you more smiles than tears.',
      'Thank you for being mine. Happy New Year 2027. I’m sorry for the hurt, and I love you endlessly.',
    ],
    closing: 'Always & forever yours,',
    signature: '♥ Your Boy',
  },
};

