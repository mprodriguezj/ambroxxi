# AMBROXXI: AI-Powered Meal Planning App

**AMBROXXI** is an innovative Progressive Web App (PWA) designed to help users plan meals efficiently using AI. It provides personalized recipes tailored to specific dietary needs, works offline, and even includes a text-to-speech (TTS) feature for hands-free cooking instructions.

## Technical Writeup (The Proof of Work)

This document serves as the technical verification of the **AMBROXXI** project. It explains the architecture of the application, details the implementation of **Gemma 3n**, discusses the challenges faced during development, and justifies the technical decisions made. The primary purpose of this writeup is to provide evidence to the judges that the claims presented in the video demo are backed by real engineering.

### Architecture Overview
The architecture of **AMBROXXI** is designed to provide a seamless and efficient user experience. The app is built as a **Progressive Web App (PWA)**, allowing it to function offline and install as a native app. 

#### **Architecture Diagram**
![Architecture Diagram](estructura.png)

### Gemma 3n Implementation
**Gemma 3n** is the AI-powered core of the recipe generation functionality in **AMBROXXI**.

- **Quantized Gemma-2b-it via Hugging Face Transformers**
- **Prompt Engineering for Structured Recipe Generation**
- **Dynamic Context Injection to Avoid Recipe Repetition**

### Key Challenges
We encountered several technical challenges, including **Offline Synchronization**, **Cross-Device State Persistence**, and **Low-Latency TTS in PWA**.

### Technical Choices
- **React** for component-based UI
- **Flask** for lightweight API
- **Transformers.js** for browser-side fallback

## Installation

To get started with **AMBROXXI**, follow the steps below:

1. Clone the repository:
    ```bash
    git clone https://github.com/tu-usuario/ambroxxi.git
    ```

2. Install dependencies for frontend and backend:
    ```bash
    cd frontend
    npm install
    cd ../backend
    pip install -r requirements.txt
    ```

3. Run the Flask API:
    ```bash
    python app.py
    ```

4. Start the React app:
    ```bash
    npm start
    ```
---