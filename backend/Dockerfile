FROM python:3.11-slim

WORKDIR /app

# Install system dependencies (build-essential, git if needed)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install python packages
COPY requirements.txt /app/
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy backend application code
COPY backend/ /app/

# Expose port (default 8000, Render/Railway injects PORT env variable)
ENV PORT=8000
EXPOSE 8000

# Start Uvicorn bound to 0.0.0.0
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]

