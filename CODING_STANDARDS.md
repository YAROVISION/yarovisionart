# Coding Standards

Стандарти коду YV Art: проєктні домовленості, які потребують судження під час перегляду diff і не можуть бути повністю замінені інструментами, щоб зупиняти типові повторювані помилки AI. Основні тексти згруповано за доменами в `docs/standards/`.

## Як користуватися

1. Складіть список змінених шляхів у межах перегляду та прочитайте відповідні норми за таблицею нижче. Під час перегляду незакомічених змін порівнюйте робочу директорію з merge base заданої базової лінії та перевіряйте невідстежувані файли в межах змін.
2. У кожній нормі заголовок третього рівня — це саме правило, а основний текст пояснює причину, ціну порушення та умови винятку. Повідомляючи про порушення, посилайтеся у форматі «файл + заголовок правила».
3. Те, що вже суворо перевіряється лінтерами, перевіркою типів, `scripts/audit_tests.py` та `scripts/audit_conventions.py`, до норм не вноситься і під час рев’ю повторно не репортиться.

<!-- standards-index:start -->
| Стандарт | Застосовні шляхи |
|---|---|
| [`docs/standards/backend.md`](docs/standards/backend.md) | `lib/**`, `server/**`, `scripts/**`, `alembic/**`, `packages/**` |
| [`docs/standards/copy.md`](docs/standards/copy.md) | `frontend/src/i18n/zh/**`, `lib/i18n/zh/**`, `website/docs/**`, `README.md`, `CONTRIBUTING.md`, `docs/**`, `AGENTS.md`, `GLOSSARY.md`, `**/CLAUDE.md`, `.claude/rules/**`, `.agents/skills/**/*.md`, `agent_runtime_profile/**/*.md` |
| [`docs/standards/docs.md`](docs/standards/docs.md) | `website/docs/**`, `website/i18n/*/docusaurus-plugin-content-docs/current/**`, `README.md`, `README.en.md`, `CONTRIBUTING.md` |
| [`docs/standards/frontend.md`](docs/standards/frontend.md) | `frontend/src/**` |
| [`docs/standards/general.md`](docs/standards/general.md) | `**` |
| [`docs/standards/providers.md`](docs/standards/providers.md) | `lib/backends/**`, `lib/custom_provider/**`, `lib/config/**`, `lib/billing/**`, `lib/agent/agent_provider_catalog.py`, `lib/prompts/prompt_builders*.py`, `agent_runtime_profile/**`, `docs/api-docs/**` |
| [`docs/standards/testing.md`](docs/standards/testing.md) | `tests/**`, `packages/*/tests/**`, `frontend/src/**/*.test.*`, `frontend/src/test/**`, `frontend/src/__mocks__/**`, `frontend/e2e/**`, `frontend/playwright.config.ts`, `frontend/vitest.config.ts`, `scripts/e2e_record_backend.py`, `scripts/local_instance.py` |
<!-- standards-index:end -->

## Підтримка

Помилки, які варто виправити на рівні середовища, подаються на етапі фінальної самоперевірки як кандидати на уроки, фіксуються інспекцією в `docs/LESSONS.md` і підвищуються за порогом; правила запису, підрахунку, підвищення та виходу описано у скілах `lessons` і `lessons-sweep`, а конфігурація проєкту — в [`docs/agents/lessons-sweep.md`](docs/agents/lessons-sweep.md). Під час додавання, зміни або видалення правил керуйтеся такими критеріями:

- **Де розміщувати**: визначайте носій за класифікацією [retro](.agents/skills/retro/SKILL.md); усе, що можна перевірити механічно, виносьте у правила лінтера, тести або перевірки в `scripts/audit_conventions.py`. Розділяйте етап реалізації та етап рев’ю за ціною переробки: знання з високою ціною помилки (неправильний вибір шару чи структури, наприклад серіалізація викликів сесії через SessionActor, оновлення після запису через `refreshAfterWrite`, підключення редагованого контенту до `useEditUnit`) записуйте в архітектурні або довідкові документи, щоб на них натрапляли ще під час реалізації; решту — в норми для етапу рев’ю.
- **Чи має правило існувати**: контрфактична перевірка. Правило виправдане лише тоді, коли без нього рев’юер пропустив би клас проблем, які реально траплялися й можуть повторитися.
- **Як розділяти**: розбивайте файли норм лише за суттєвої різниці в застосовних шляхах. Єдина вигода від поділу — рев’юер читає лише релевантну частину.

Застосовні шляхи визначаються полем `paths` у frontmatter кожного файлу. Таблиця вище та мапінг шляхів у `.coderabbit.yaml` генеруються командою `uv run python scripts/audit_conventions.py --fix`, а CI перевіряє їхню відповідність frontmatter.
