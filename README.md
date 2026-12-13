# Zarium Parfum — Vitrine Cinematográfica

Prévia online: https://zarium-parfum-cinematic-preview-f5afjaj81-gabriel-rodrigues2.vercel.app/

Esta branch guarda a versão inspirada nos vídeos de referência, com os 23 produtos do catálogo e notas olfativas animadas em WebGL.

## Como executar

1. Rode `bash setup-assets.sh` para copiar as imagens reais dos produtos e os cenários da prévia.
2. Rode `python3 -m http.server 8000` e abra http://localhost:8000.

O motor WebGL é independente de CDN; o atlas de texturas está embutido em `realtime3d.css`. Os frascos são fotos originais recortadas dinamicamente no navegador, não modelos 3D fotorrealistas.

Esta branch não altera a loja oficial.
