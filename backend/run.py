#!/usr/bin/env python
"""
Entry point for the Health Prediction API server
"""

import uvicorn
import sys
from app.config import settings

def main():
    """Run the FastAPI application"""
    print("""
    ╔══════════════════════════════════════════════════════════╗
    ║                                                          ║
    ║     🏥 Health Prediction API Server                      ║
    ║     AI-Powered Health Risk Assessment                    ║
    ║                                                          ║
    ║     Version: 1.0.0                                      ║
    ║     Debug Mode: {}                                      ║
    ║                                                          ║
    ╚══════════════════════════════════════════════════════════╝
    """.format("ON" if settings.DEBUG else "OFF"))
    
    uvicorn.run(
        "app.main:app",
        host="127.0.0.1",  # Use localhost instead of 0.0.0.0 for Windows
        port=8000,
        reload=settings.DEBUG,
        log_level="info"
    )

if __name__ == "__main__":
    main()