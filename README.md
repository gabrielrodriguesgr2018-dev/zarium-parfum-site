# Zarium Parfum — 3D Studio

Vitrine demonstrativa com frascos e ingredientes em **3D real (WebGL/Three.js)**, catálogo de 23 produtos e 19 fragrâncias navegáveis. Inclui busca, filtros, sacola e solicitação de disponibilidade pelo WhatsApp.

## Executar

Sirva esta pasta por HTTP: `python -m http.server 8000` e abra `http://localhost:8000`. `type=module` exige um servidor local, não `file://`.

## Arquitetura
- `index.html`, `styles.css`, `app.js`, `catalog.js`: site.
- `stage3d.js`: motor 3D em tempo real, modelos de frascos construídos por geometria, notas 3D animadas, controle de câmera, iluminação e fallback.
- A cena utiliza Three.js r160 (licença MIT) carregado do CDN jsDelivr. Se o carregamento falhar, a fotografia 2D aparece como modo compatível.
- `assets/products/`: fotografias reais dos produtos usadas no catálogo e como fallback.

**Limitação:** os frascos tridimensionais são interpretações estilizadas geradas proceduralmente. Não são escaneamentos nem réplicas 3D exatas das embalagens comerciais. Para fidelidade absoluta, é preciso obter modelos 3D oficiais ou fotografar cada embalagem para modelagem.

Os preços e estoques representam o catálogo observado em 12/12/2026 e devem ser confirmados antes da venda. Nenhum pagamento ou baixa de estoque em tempo real é realizado no site. O site oficial da Zarium Parfum não é alterado por esta prévia.