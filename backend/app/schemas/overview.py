from datetime import date

from pydantic import BaseModel, Field


class MonthlyAmounts(BaseModel):
    month: date
    income: dict[str, float] = Field(default_factory=dict)
    expenses: dict[str, float] = Field(default_factory=dict)


class Overview(BaseModel):
    first_date: date | None
    last_date: date | None
    months: list[MonthlyAmounts]
