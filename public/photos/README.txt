HOW TO ADD YOUR OWN PHOTOS
==========================

1. Drop your photos into this folder (d:\her\public\photos\)
   Recommended names:
     photo1.jpg
     photo2.jpg
     photo3.jpg
     photo4.jpg
     photo5.jpg
     photo6.jpg

   (PNG or WEBP also work — just update the `src` path in src/storyConfig.js!)

2. Best aspect ratio: Landscape (4:3 or 3:2) or square works best inside the frames.
   Keep file sizes under ~1.5 MB each so it loads super fast on mobile!

3. Until you add real photos, the gallery automatically displays cute
   illustrated placeholder memory cards so the website looks complete right away.
   As soon as you place a file at `public/photos/photo1.jpg` (etc.), it will
   automatically replace the placeholder!

HOW TO ADD YOUR OWN MUSIC
=========================
Drop an MP3 file in `d:\her\public\music.mp3` and set:
  musicUrl: '/music.mp3'
in `src/storyConfig.js`.
If left empty (`''`), a gentle built-in romantic piano/music-box melody plays instead!

