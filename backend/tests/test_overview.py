from datetime import date

from fastapi.testclient import TestClient

from app.database import get_db
from app.main import app
from app.models.transaction import ExpenseCategory, IncomeCategory, Transaction, TransactionType

client = TestClient(app)


def test_empty_overview() -> None:
    assert client.get("/statistics/monthly-overview").json() == {
        "first_date": None, "last_date": None, "months": [],
    }


def test_undo_restores_uncategorized_expense_in_overview() -> None:
    with next(app.dependency_overrides[get_db]()) as db:
        entry = Transaction(
            transaction_date=date(2025, 2, 1),
            amount=-12.50,
            currency="EUR",
            account_number="TEST",
            source_bank="TEST",
            description="Sample purchase",
            transaction_type=TransactionType.EXPENSE,
        )
        db.add(entry)
        db.commit()
        endpoint = f"/transactions/{entry.id}/category"

    for category in ("Groceries", ""):
        response = client.patch(endpoint, params={"category": category, "transaction_type": "Expense"})
        assert response.status_code == 200
        months = client.get("/statistics/monthly-overview").json()["months"]
        assert months[-1]["expenses"] == {category or "Uncategorized expenses": 12.50}


def test_overview_reconciles_categories_dates_and_budget() -> None:
    with next(app.dependency_overrides[get_db]()) as db:
        for day, amount, category, currency in [
            ("2024-01-01", -1, None, "EUR"),
            ("2024-03-01", 100, IncomeCategory.SALARY, "EUR"),
            ("2024-03-02", -20, ExpenseCategory.INTERNAL_TRANSFER, "EUR"),
            ("2024-03-03", 20, IncomeCategory.INTERNAL_TRANSFER, "EUR"),
            ("2024-03-04", -10, ExpenseCategory.GROCERIES, "EUR"),
            ("2025-02-01", -3.1, ExpenseCategory.GROCERIES, "EUR"),
            ("2025-02-28", -2.2, ExpenseCategory.GROCERIES, "EUR"),
            ("2025-02-28", -80, ExpenseCategory.GROCERIES, "USD"),
            ("2025-02-28", -5, None, "EUR"),
            ("2025-03-01", 1, None, "USD"),
        ]:
            db.add(Transaction(
                transaction_date=date.fromisoformat(day), amount=amount, currency=currency,
                account_number="TEST", source_bank="TEST", description="Sample",
                transaction_type=TransactionType.EXPENSE if amount < 0 else TransactionType.INCOME,
                expense_category=category if amount < 0 else None,
                income_category=category if amount > 0 else None,
            ))
        db.commit()

    months = client.get("/statistics/monthly-overview").json()["months"]
    history = client.get("/statistics/monthly-overview?all_history=true").json()["months"]
    assert len(history) == 14
    assert history[0]["month"] == "2024-01-01"
    assert history[-12:] == months
    assert len(months) == 12
    assert months[0] == {"month": "2024-03-01", "income": {"Salary": 100}, "expenses": {"Groceries": 10}}
    assert months[1]["expenses"] == {}
    assert months[-1]["expenses"] == {"Groceries": 5.3, "Uncategorized expenses": 5}
    assert client.get("/statistics/monthly-overview?through=2024-01-01").json()["months"][0]["expenses"] == {"Uncategorized expenses": 1}
    for category, expected in months[-1]["expenses"].items():
        items = client.get("/transactions/", params={
            "currency": "EUR", "category": category, "start_date": "2025-02-01", "end_date": "2025-02-28"
        }).json()["items"]
        assert round(sum(abs(item["amount"]) for item in items), 2) == expected
    client.post("/budgets/", json={"category": "Groceries", "limit_amount": 10})
    assert client.get("/budgets/progress").json()[0]["spent"] == 5.3
    assert client.get("/budgets/suggestion?category=Groceries&target_date=2024-03-01&months=1").json()["suggested_limit"] == 10
