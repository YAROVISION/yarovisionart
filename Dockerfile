FROM node:26-slim AS frontend-builder

WORKDIR /build/frontend

RUN npm install -g pnpm@12.26.0

COPY frontend/package.json frontend/pnpm-lock.yaml frontend/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY frontend/ ./
RUN pnpm build

FROM python:3.12-slim AS production

# APT_REFRESH передається з CI за ISO-тижнем; зміна значення скидає кеш цього шару, забезпечуючи регулярне оновлення системних пакетів
ARG APT_REFRESH=unset
RUN echo "apt refresh: ${APT_REFRESH}" \
    && apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get upgrade -y \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    git \
    tzdata \
    && rm -rf /var/lib/apt/lists/*

# Оновлюємо попередньо встановлений у базовому образі pip: усі залежності встановлюються через uv і pip у рантаймі не використовується,
# але старий pip із python:3.12-slim викликає CVE-попередження сканера образів, тому оновлюємо його для усунення цих алертів
RUN python -m pip install --no-cache-dir --upgrade pip

COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH"

ENV PATH="$PATH:/root/.local/bin"

RUN mkdir -p /root/.local/bin /root/.claude /root/.codex /root/.gemini /root/.pi /app/projects/runtime/managed-cli

ENV TZ=Asia/Shanghai

# Спочатку копіюємо файли залежностей та метаданих пакетів для використання кешу; підпакети workspace встановлюються на цьому кроці, тому їхні вихідні коди мають бути вже на місці
COPY pyproject.toml uv.lock README.md ./
COPY packages/ packages/
RUN uv sync --locked --no-dev --no-install-project

COPY lib/ lib/
COPY server/ server/
RUN uv sync --locked --no-dev
COPY alembic/ alembic/
COPY alembic.ini ./
COPY scripts/ scripts/
COPY agent_runtime_profile/ agent_runtime_profile/
COPY public/ public/
# Додаємо повідомлення про ліцензію вбудованого ffmpeg (див. NOTICE) до образу
COPY LICENSE NOTICE ./
COPY LICENSES/ LICENSES/

COPY --from=frontend-builder /build/frontend/dist/ frontend/dist/

ARG BUILD_COMMIT=
ENV ARCREEL_BUILD_COMMIT=${BUILD_COMMIT}

EXPOSE 1241

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD curl -f http://localhost:1241/health || exit 1

CMD ["uvicorn", "server.app:app", "--host", "0.0.0.0", "--port", "1241", "--timeout-graceful-shutdown", "10"]
