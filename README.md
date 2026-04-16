# AI-First CRM HCP Module

This repository contains the solution for Task 1 of the assignment: an AI-first CRM module for Healthcare Professionals (HCPs) featuring a structured form and a conversational LangGraph AI agent.

## Tech Stack
* **Frontend:** React, Redux Toolkit, Tailwind CSS, Lucide React
* **Backend:** Python, FastAPI, LangGraph, LangChain, Groq (gemma2-9b-it)
* **Database:** PostgreSQL

## How to Run

### Backend Setup
1. Navigate to the `backend` folder: `cd backend`
2. Install dependencies: `pip install -r requirements.txt`
3. Set your Groq API key as an environment variable or add a `.env` file.
4. Run the FastAPI server: `uvicorn main:app --reload`
   *(Server will start on http://localhost:8000)*

### Frontend Setup
1. Navigate to the `frontend` folder: `cd frontend`
2. Install dependencies: `npm install`
3. Start the React app: `npm start`
   *(App will start on http://localhost:3000)*