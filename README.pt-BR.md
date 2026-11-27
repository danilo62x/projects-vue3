# Projetos Kanban / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de gestão de projetos estilo Kanban (Trello/Linear) em Vue 3 + Tailwind: dashboard com KPIs e gráficos, quadros com colunas e cards arrastáveis (drag-and-drop), detalhe de tarefa (checklist, labels, responsáveis, comentários), minhas tarefas, calendário, timeline, equipe. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Quadros Kanban com drag-and-drop (mover e reordenar cards)
- Detalhe de tarefa: checklist, labels, responsáveis, comentários
- Dashboard com KPIs e gráficos (status, atividade, burndown)
- Minhas tarefas, calendário, timeline e equipe
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Quadro: Kanban com drag-and-drop
- Dashboard: KPIs, status, burndown
- Tarefa: Checklist, labels, comentários
- Timeline: Gantt simples por projeto

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `admin@projetos.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, layout, pm, ui
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/projects-react
- Angular 19: https://github.com/danilo62x/projects-angular
- Laravel 11: https://github.com/danilo62x/projects-laravel
- HTML estático: https://github.com/danilo62x/projects-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
