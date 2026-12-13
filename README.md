# Zarium Parfum — Studio Premium

Protótipo de uma loja premium da Zarium Parfum inspirado nos vídeos de referência, com troca de cenários, notas olfativas animadas, catálogo real e sacola demonstrativa.

## Como executar

Site estático sem framework: abra `index.html` em um servidor HTTP local (ex.: `python -m http.server 8000`) ou faça deploy estático na Vercel.

## Arquivos

- `index.html`: estrutura semântica e acessível da página.
- `styles.css`: identidade visual responsiva, efeitos leves e atlas de ingredientes incorporado.
- `catalog.js`: 23 produtos e preços do catálogo consultado em 12/12/2026; 19 cenas de fragrância com notas ilustradas.
- `app.js`: navegação da vitrine, filtros, busca, sacola e envio de solicitação pelo WhatsApp.

## Fotografias dos produtos

A versão hospedada na Vercel inclui `assets/products/*.webp` obtidos do catálogo oficial da Zarium Parfum. No código-fonte do GitHub, essas fotos **ainda não foram incorporadas ao repositório**; quando abertas fora da publicação da Vercel, as imagens tentam carregar do catálogo oficial e, caso falhem, mostram uma apresentação alternativa. Para um deploy independente a partir do GitHub, copie as 23 imagens para `assets/products/`.

## Limitações da prévia

- É uma simulação visual com fotografias reais, não uma loja com pagamento integrado.
- Estoque e valores são um instantâneo e **não** sincronizam automaticamente com o catálogo oficial.
- Notas e ingredientes são representações ilustrativas dos acordes das fragrâncias; confirme informações olfativas com o fabricante antes de publicar comercialmente.
- Os efeitos são animações CSS com aparência de profundidade, não modelos 3D completos.
- A loja oficial publicada em `zarium-parfum-catalogo.vercel.app` não é alterada por este projeto.

## GitHub e Vercel

O projeto pode ser conectado como uma aplicação estática. A integração automática GitHub ↔ Vercel requer que a conta da Vercel tenha acesso ao GitHub; autorizar o GitHub somente no ChatGPT não concede automaticamente essa conexão à Vercel.