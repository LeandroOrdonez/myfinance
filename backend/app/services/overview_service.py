from datetime import date

from dateutil.relativedelta import relativedelta
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..models.transaction import ExpenseCategory, IncomeCategory, Transaction, TransactionType
from ..schemas.overview import MonthlyAmounts, Overview


def get_overview(db: Session, through: date | None = None, *, all_history: bool = False) -> Overview:
    """Group EUR ledger entries once, retaining calendar gaps and uncategorized rows."""
    tx = Transaction
    first, last = db.query(
        func.min(tx.transaction_date), func.max(tx.transaction_date)
    ).filter(tx.currency == "EUR").one()
    if not last:
        return Overview(first_date=None, last_date=None, months=[])

    end = (through or last).replace(day=1)
    start = first.replace(day=1)
    if not all_history:
        start = max(start, end - relativedelta(months=11))
    months: dict[str, MonthlyAmounts] = {}
    cursor = start
    while cursor <= end:
        months[cursor.strftime("%Y-%m")] = MonthlyAmounts(month=cursor)
        cursor += relativedelta(months=1)

    month = func.strftime("%Y-%m", tx.transaction_date)
    rows = db.query(
        month, tx.transaction_type, tx.expense_category, tx.income_category,
        func.sum(func.abs(tx.amount)),
    ).filter(
        tx.currency == "EUR",
        tx.transaction_date >= start,
        tx.transaction_date < end + relativedelta(months=1),
        tx.transaction_type.in_([TransactionType.INCOME, TransactionType.EXPENSE]),
    ).group_by(month, tx.transaction_type, tx.expense_category, tx.income_category)

    for key, kind, expense, income, total in rows:
        is_income = kind == TransactionType.INCOME
        category = income if is_income else expense
        if category in (ExpenseCategory.INTERNAL_TRANSFER, IncomeCategory.INTERNAL_TRANSFER):
            continue
        target = months[key].income if is_income else months[key].expenses
        name = category.value if category else ("Uncategorized income" if is_income else "Uncategorized expenses")
        target[name] = round(target.get(name, 0) + total, 2)

    return Overview(first_date=first, last_date=last, months=list(months.values()))
