
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from authentication.router import router as authentication_router
from expenses.router import router as expenses_router
from categories.router import router as categories_router
from dashboard.router import router as dashboard_router
from history.router import router as history_router
from reports.router import router as reports_router
from accounts.router import router as accounts_router


app = FastAPI(
    title="Expense Tracker API",
    description="Expense Tracker Backend APIs",
    version="1.0.0"
)


# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Connect Authentication Router
app.include_router(authentication_router)

# Connect Expense Router
app.include_router(expenses_router)

# Connect Category Router
app.include_router(categories_router)

# Connect Dashboard Router
app.include_router(dashboard_router)

# Connect History Router
app.include_router(history_router)

#connect reports router
app.include_router(reports_router)

# Connect Accounts Router
app.include_router(accounts_router)


@app.get("/")
def home():
    return {
        "message": "Expense Tracker API is running successfully"
    }
