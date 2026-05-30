#  HealthPredict AI

An AI-powered health risk assessment application that analyzes blood test results to predict potential health conditions including diabetes, anemia, and cardiovascular risks.

##  Features

- **CRUD Operations**: Full patient record management (Create, Read, Update, Delete)
- **AI Health Predictions**: Intelligent risk assessment based on blood markers
- **Data Validation**: Input validation for emails, dates, and health metrics
- **Visual Analytics**: Interactive charts for risk distribution and health trends
- **Export Functionality**: Export patient data to CSV format
- **Responsive Design**: Works on desktop, tablet, and mobile devices

##  Technology Stack

### Backend
- **FastAPI** - High-performance Python web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **SQLite/PostgreSQL** - Database
- **Pydantic** - Data validation

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

##  Prerequisites

- Python 3.9+
- Node.js 16+
- npm or yarn

## Installation

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your configuration
python run.py