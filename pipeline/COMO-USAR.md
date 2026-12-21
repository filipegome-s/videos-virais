# Pipeline dos vídeos (referência: "Casa preta no deserto")
- web/lib.js: personagens (char = feijãozinho), cenários e helpers. scenes.js: SHOTS [{ph: índice em TIMING.ph, f:(t,d)=>svg}].
- web/timing.js (gerado por vídeo): window.TIMING={dur, ph:[início de cada shot em s]}.
- tools/render.py: ROOT no topo; `stills f1,f2` → work/qa/stills; `full a b out.mp4` (frames a..b).
- tools/sfx.py: CUES (t, som, ganho); `python3 sfx.py DUR audio/sfx.wav`.
- Mix: amix voz + sfx*0.63, AAC 192k, 1080x1920 30fps.
- Vídeos finais: videos/AAAA-MM-DD-slug.mp4 → URL raw.githubusercontent.com/filipegome-s/videos-virais/main/videos/...
- Capa: `python3 tools/thumb.py out/final.mp4 SEG "LINHA 1" "LINHA 2" thumbs/AAAA-MM-DD-slug.jpg [cx cy]` → thumbs/ no repo; no Metricool vai como videoThumbnailUrl (raw.githubusercontent.com/.../thumbs/...jpg).
