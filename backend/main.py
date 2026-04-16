

import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Annotated, TypedDict
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langchain_core.messages import HumanMessage, AIMessage
import psycopg2

app = FastAPI()

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Database Connection ---
def get_db_connection():
    # Update with your actual PostgreSQL credentials before running
    return psycopg2.connect(
        dbname="crm_db", user="postgres", password="password", host="localhost"
    )

# --- LangGraph & LLM Setup ---
# Set your API key in your environment: export GROQ_API_KEY="your_key"
groq_api_key = os.getenv("GROQ_API_KEY", "fallback_or_error_if_missing")
llm = ChatGroq(model="gemma2-9b-it", groq_api_key=groq_api_key)

class AgentState(TypedDict):
    messages: Annotated[list, add_messages]
    extracted_data: dict
    current_action: str

# --- Tools ---
def log_interaction_tool(data: dict):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO hcp_interactions (hcp_name, topics_discussed, sentiment) 
            VALUES (%s, %s, %s) RETURNING id;
        """, (data.get('hcp_name', 'Unknown'), data.get('topics_discussed', ''), data.get('sentiment', 'Neutral')))
        interaction_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return f"Interaction logged successfully with ID: {interaction_id}"
    except Exception as e:
        return f"Database error: {str(e)}"

# --- Nodes ---
def process_input(state: AgentState):
    user_message = state['messages'][-1].content
    prompt = f"""
    Extract the HCP Name, Topics Discussed, and Sentiment (Positive/Neutral/Negative) from the following text.
    Return ONLY a valid JSON object with the keys: hcp_name, topics_discussed, sentiment.
    Text: {user_message}
    """
    response = llm.invoke([HumanMessage(content=prompt)])
    
    try:
        # Strip potential markdown formatting from the LLM response
        clean_json = response.content.replace('```json', '').replace('```', '').strip()
        extracted = json.loads(clean_json)
        return {"extracted_data": extracted, "current_action": "log"}
    except json.JSONDecodeError:
        return {"current_action": "error"}

def execute_tool(state: AgentState):
    if state.get("current_action") == "log":
        result = log_interaction_tool(state["extracted_data"])
        return {"messages": [AIMessage(content=result)]}
    return {"messages": [AIMessage(content="I couldn't quite understand the details. Could you provide the HCP name, topics, and sentiment clearly?")]}

# --- Graph Compilation ---
graph_builder = StateGraph(AgentState)
graph_builder.add_node("process", process_input)
graph_builder.add_node("execute", execute_tool)

graph_builder.set_entry_point("process")
graph_builder.add_edge("process", "execute")
graph_builder.add_edge("execute", END)

agent_executor = graph_builder.compile()

# --- API Endpoints ---
class ChatInput(BaseModel):
    message: str

@app.post("/api/chat")
async def chat_with_agent(input_data: ChatInput):
    try:
        final_state = agent_executor.invoke({"messages": [HumanMessage(content=input_data.message)]})
        return {"reply": final_state["messages"][-1].content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)