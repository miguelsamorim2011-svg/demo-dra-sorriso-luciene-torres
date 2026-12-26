# Dra. Sorriso — Luciene Torres (site de demonstração)

Site de demonstração não oficial para a clínica odontológica **Dra. Sorriso Luciene Torres**, no Recanto das Emas, Brasília – DF.

> **Este site é de teste e será fechado automaticamente após 12 horas.**

- **Publicação (UTC):** 2026-12-26T18:11:00Z (26/12, às 15h11 em Brasília)
- **Encerramento automático (UTC):** 2026-12-27T06:12:00Z
- **Encerramento em Brasília (UTC-3):** 27/12, às 03h12 (horário de Brasília)
- **Endereço:** https://miguelsamorim2011-svg.github.io/demo-dra-sorriso-luciene-torres/

## Como funciona o encerramento

1. **No navegador:** `assets/js/config.js` guarda o instante exato de encerramento (`expiresAt`). A contagem regressiva aparece na barra fixa do topo e no rodapé; ao chegar a zero, o site é substituído pela tela "Demonstração encerrada".
2. **No GitHub Pages:** o workflow `.github/workflows/encerrar.yml` roda em horários programados logo após o vencimento (com execuções de reforço) e publica a página `_encerramento/index.html` no lugar do site. Também pode ser disparado manualmente em **Actions → Encerrar demonstração → Run workflow**.
3. O workflow `.github/workflows/deploy.yml` publica o site a cada `push` na branch `main`.

## Estrutura

- `index.html` — página principal
- `assets/css/style.css` — estilos
- `assets/js/config.js` — data de encerramento e links
- `assets/js/main.js` — contagem regressiva, menu, acordeão, horários e revelações
- `assets/images/` — fotografias reais da clínica e da profissional (perfil público no Google Maps) e capa para compartilhamento
- `_encerramento/index.html` — página exibida depois do encerramento
- `.github/workflows/` — publicação e encerramento automático

## Fontes e avisos

- Dados públicos do perfil no Google Maps (endereço, telefone, nota 4,8 com 61 avaliações, horários e acessibilidade), consultados em 26/12/2026.
- Trechos de avaliações públicas do Google Maps, com opiniões e resultados individuais que podem variar.
- Fotografias reais obtidas do perfil público da clínica no Google Maps (fev. de 2025 e mai. de 2022), creditadas a Gabrielly Torres e Luize Torres: fachada com a placa (capa e topo), retrato da Dra. Luciene, recepção e placa da clínica. Nenhuma imagem foi gerada por IA nem obtida de banco de imagens.
- O site é uma demonstração e não substitui uma consulta odontológica. `robots.txt` e a meta `noindex` impedem a indexação.
