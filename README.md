# Zarium Parfum — Cinematic Worlds

Protótipo visual de uma vitrine de perfumaria premium inspirado no vídeo de referência fornecido pelo proprietário. As seis atmosferas principais — rosas, oceano, oud, baunilha, floresta e noite — combinam imagens artísticas de cenário com **fotografias reais** do catálogo Zarium Parfum. Os ingredientes movem-se em camadas 3D CSS com animações e perspectiva, não são modelos 3D fotorrealistas.

## Rodar localmente

- Requer Node.js 18+.
- Execute `node build.mjs` para criar `dist/` com todos os arquivos e **baixar as 23 fotos originais** do catálogo Zarium (requer internet).
- Execute `cd dist && python3 -m http.server 8000` e abra http://localhost:8000.

## Publicação

`vercel.json` executa `node build.mjs` e publica `dist`. Ao vincular o repositório à Vercel, as fotos serão trazidas do catálogo oficial durante a compilação. O site já funciona na prévia Vercel publicada diretamente; o vínculo GitHub–Vercel do usuário ainda precisa ser finalizado na conta Vercel para disparar deploys automáticos.

## Funcionalidades

- 6 temas cinematográficos com navegação/teclado/toque.
- 19 experiências olfativas acessíveis a partir dos cards de produtos.
- 23 produtos, filtros, busca e sacola persistente; mensagem de pedido pelo WhatsApp.
- Respeito à configuração de movimento reduzido e suporte a dispositivos móveis.
- Fotografias do catálogo mantidas inalteradas; a transparência da vitrine principal é processada uma única vez no cliente, sem alterar a foto original.

**Atenção:** preços, quantidade e disponibilidade são um instantâneo de 12/12/2026 e exigem confirmação. Prévia **não** é checkout de pagamentos. A loja oficial não é modificada por este projeto.
