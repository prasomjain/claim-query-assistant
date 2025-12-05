# 🏥 Claims Query Assistant

![Project Status](https://img.shields.io/badge/Status-Active-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Tech Stack](https://img.shields.io/badge/Stack-FastAPI%20%7C%20React%20%7C%20ChromaDB%20%7C%20Gemini-orange)

A robust **RAG (Retrieval-Augmented Generation)** application designed to revolutionize how insurance claims data is queried. By combining the power of **Google Gemini** LLM with **ChromaDB** vector search, this assistant provides instant, accurate, and context-aware answers to complex questions about claim statuses, denial reasons, and provider details.

---

## 🌟 Key Features

- **🧠 Advanced RAG Architecture**: Retrieves relevant claims data using semantic search and generates natural language answers.
- **💬 Context-Aware Chat**: Understands follow-up questions and maintains context (via the LLM's reasoning on retrieved docs).
- **⚡ High-Performance Backend**: Built with **FastAPI** for asynchronous request handling and speed.
- **🎨 Modern, Responsive UI**: Developed with **React**, **Vite**, and **Tailwind CSS**, featuring smooth animations (Framer Motion).
- **📊 Automated Data Pipeline**:
    - **Data Generation**: Script to create realistic dummy data (Patients, Doctors, Claims).
    - **ETL Process**: Automated extraction, transformation, and loading of data into the vector store.
- **🛡️ Secure & Scalable**: Environment-based configuration and modular architecture.

---

## 🏗️ Architecture

```mermaid
graph TD
    User[User] -->|Queries| Frontend[React Frontend]
    Frontend -->|HTTP Request| Backend[FastAPI Backend]
    Backend -->|1. Search| ChromaDB[(ChromaDB Vector Store)]
    ChromaDB -->|2. Return Docs| Backend
    Backend -->|3. Send Context + Query| Gemini[Google Gemini API]
    Gemini -->|4. Generate Answer| Backend
    Backend -->|Response| Frontend
    
    subgraph "Data Pipeline"
        Script[generate_data.py] -->|Creates CSV| Data[claims_full.csv]
        Data -->|ETL Process| ChromaDB
    end
```

---

## 🛠️ Tech Stack

### **Backend**
- **Core**: `FastAPI`, `Uvicorn`
- **AI/ML**: `google-generativeai` (Gemini), `sentence-transformers`, `chromadb`
- **Data Processing**: `pandas`, `faker`
- **Utilities**: `python-dotenv`

### **Frontend**
- **Core**: `React 18`, `TypeScript`, `Vite`
- **Styling**: `Tailwind CSS`, `Lucide React` (Icons)
- **Animation**: `Framer Motion`
- **State/Network**: `Axios`

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.8+**
- **Node.js 16+** & **npm**
- **Google Gemini API Key** (Get one [here](https://aistudio.google.com/app/apikey))

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/RAG-Powered-Claims-Query-Assistant.git
cd RAG-Powered-Claims-Query-Assistant
```

### 2. Backend Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create and activate a virtual environment:**
    ```bash
    python -m venv venv
    # Windows
    venv\Scripts\activate
    # Mac/Linux
    source venv/bin/activate
    ```

3.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Configure Environment Variables:**
    Create a `.env` file in the `backend` folder:
    ```env
    GEMINI_API_KEY=your_actual_api_key_here
    ```

5.  **Generate Dummy Data (Optional but Recommended):**
    This script creates `data/claims_full.csv` with realistic test data.
    ```bash
    python scripts/generate_data.py
    ```

6.  **Start the Server:**
    ```bash
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    ```
    *The API will be available at `http://localhost:8000`.*

### 3. Frontend Setup

1.  **Navigate to the frontend directory:**
    ```bash
    cd ../frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the Development Server:**
    ```bash
    npm run dev
    ```
    *The UI will be available at `http://localhost:5173`.*

---

## 💡 Usage Guide

### Initial Data Loading (ETL)
Before asking questions, you need to populate the vector database.
1.  Open the frontend application.
2.  Look for a **"Trigger ETL"** button or use the API directly:
    -   **POST** `http://localhost:8000/trigger-etl`
3.  Wait for the process to complete (check backend logs for "ETL finished").

### Example Queries
Try asking the chatbot questions like:
- *"Show me all denied claims for diabetes."*
- *"Why was claim CLM-10045 denied?"*
- *"List the top 5 claims by amount."*
- *"What is the coverage status for patient John Doe?"*

---

## 📂 Project Structure

```
RAG-Powered-Claims-Query-Assistant/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI entry point
│   │   ├── rag.py           # RAG logic & Gemini integration
│   │   └── etl.py           # Data ingestion pipeline
│   ├── scripts/
│   │   └── generate_data.py # Dummy data generator
│   ├── data/                # Stores generated CSVs
│   ├── chroma_db/           # Vector database storage
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # API keys (not committed)
│
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── App.tsx          # Main application logic
│   │   └── index.css        # Tailwind global styles
│   ├── package.json         # Node dependencies
│   └── vite.config.ts       # Vite configuration
│
└── README.md                # Project documentation
```

---

## 🔧 Troubleshooting

- **Error: `GEMINI_API_KEY not found`**
    - Ensure you created the `.env` file in the `backend` directory and it contains your valid key.
- **Error: `Connection refused`**
    - Make sure the backend server is running on port 8000.
- **Empty Responses**
    - Ensure you have run the **ETL process** at least once to populate the database.

---

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a Pull Request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
