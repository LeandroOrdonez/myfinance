# MyFinance Dev Reference

## Commands

### Frontend
- Start dev server: `npm start` (in frontend directory)
- Build: `npm run build`
- Run all tests: `npm test`
- Run single test: `npm test -- -t "test name pattern"`
- Lint: Uses ESLint config from react-app

### Backend
- Start server: `uvicorn app.main:app --reload` (in backend directory)
- Install dependencies: `pip install -r requirements.txt`

## Code Style

### Frontend (React/TypeScript)
- Use functional components with hooks
- Strict TypeScript mode enabled - add proper type annotations
- Use Tailwind CSS for styling with clsx for conditionals
- Prefer async/await over raw promises
- Use named exports over default exports
- Component files should match their component name (PascalCase)

### Backend (Python/FastAPI)
- Type annotations required for all function parameters and returns
- Structured in models/, schemas/, services/ directories
- Use SQLAlchemy for database interactions
- Handle exceptions with try/except and proper HTTPExceptions
- Document API endpoints with docstrings and OpenAPI descriptions

## Dashboard and reporting

- Keep Dashboard, Analytics, Transactions, Budgets and Projections in the main navigation. More reports lives in the overflow menu.
- Use `useReportPeriodState` in `MainLayout` and `useReportPeriod` in Dashboard, Analytics and More reports. Preserve the `months` query parameter (3, 6, ytd, 12, 24 or all) and any existing Analytics tab and category when changing periods. The default is 12 months.
- Keep the budget month and projection horizon independent. The monthly overview API defaults to twelve months. Dashboard and Analytics request `all_history=true` and slice the EUR series locally.
- Verify period changes in both directions across all three pages, including a reload and mobile widths. Run backend tests from an isolated backend copy with `app/data/myfinance.db.mock` copied to `app/data/myfinance.db` because importing the app can initialize the database. Run `python -m pytest -q` there.
