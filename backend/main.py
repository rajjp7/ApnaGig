from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import ws

app = FastAPI()

# Optionally configure CORS here
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods  
    allow_headers=["*"],  # Allows all headers
)

# Include the WebSocket routing setup
app.include_router(ws.router)
