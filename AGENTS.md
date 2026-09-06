# AGENTS.md

Shared guidance for coding agents; `CLAUDE.md` links to this file.

## Что это

Личный проект, git remote `sagolubev/visited`. **Не часть Sigius-инфраструктуры.**

Статический сайт-визитка (CNAME `n1o.ru`): вращающийся ASCII-глобус с панелью
посещённых стран. Без README; данные стран генерируются скриптами (`scripts/`,
`countries.txt`), сборка статики через Node:

```bash
npm run build    # build:data + build:static
npm run check    # build + node --check сгенерированных файлов
```

Деплой через GitHub Actions (`.github/workflows/deploy.yml`).

Без infra-контекста: не привязывать к Sigius runbook'ам, кластерам и секретам.
