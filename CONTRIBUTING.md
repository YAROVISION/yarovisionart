# Запуск і розробка

## Передумови

- Python 3.12+, `uv`
- Node.js 26.14.0+, `pnpm`

## Встановлення залежностей та ініціалізація БД

```bash
uv sync
cd frontend && pnpm install && cd ..
uv run alembic upgrade head
```

## Запуск локального середовища

```bash
# Бекенд (термінал 1)
uv run uvicorn server.app:app --reload --reload-dir server --reload-dir lib --port 1241

# Фронтенд (термінал 2)
cd frontend && pnpm dev
```

Після запуску інтерфейс доступний за адресою <http://localhost:5173>.

## Перевірка

```bash
# Тести та перевірка типів фронтенду
cd frontend && pnpm test && pnpm typecheck

# Швидка перевірка змінених доменів
uv run python scripts/gate.py --changed
```
