# Zarium Parfum — vitrine cinematográfica (protótipo)

Projeto demonstrativo da Zarium Parfum com catálogo, animações de notas olfativas, filtros, busca e sacola. Esta versão foi preparada a partir do último protótipo corrigido (v9).

## Como testar

Abra `index.html` no navegador ou rode `python -m http.server 8000` nesta pasta e visite http://localhost:8000.

- Página estática: HTML, CSS e JavaScript, sem dependências de instalação.
- Contém 23 itens do catálogo consultado em 12/12/2026; preços e estoque são um **instantâneo** e não acompanham atualizações da loja automaticamente.
- As imagens dos produtos são chamadas do catálogo oficial publicado em https://zarium-parfum-catalogo.vercel.app/; por isso, é necessária conexão com a internet.
- A experiência 3D é simulada com camadas e animações CSS, não com modelos 3D completos.
- Esta é uma **prévia**. Não há integração com pagamentos ou estoque em tempo real.

## Desenvolvimento seguro

1. Fazer alterações em branches separadas e revisar em previews da Vercel.
2. Corrigir fotos/recortes e otimizar animações especialmente para Safari no iPhone.
3. Trazer fotos para arquivos locais em `assets/products/` e manter um catálogo sincronizado.
4. Verificar valores, estoque e checkout antes de colocar qualquer versão em produção.

**A loja oficial não é alterada por commits neste repositório.**

## Arquivos

- `index.html` — interface demonstrativa e interações.
- `.gitignore` — exclui arquivos temporários/segredos do Git.
