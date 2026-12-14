# Chat Box

A real-time chat application with a React frontend and a Node.js/Express backend. Users can register, log in, exchange private messages, view message history, and see online status. The backend also provides group-chat API and Socket.IO support.

## Requirements

- Node.js and npm
- A MongoDB instance

## Setup

Create `backend/.env` with your MongoDB connection string and a private JWT signing secret:

```env
MONGO_URI=mongodb://127.0.0.1:27017/chatbox
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
```

Install dependencies in each application directory:

```sh
cd backend
npm install

cd ../frontend
npm install
```

## Run locally

Start the backend in one terminal:

```sh
cd backend
npm run dev
```

Start the frontend in another terminal:

```sh
cd frontend
npm start
```

The frontend runs at [http://localhost:3000](http://localhost:3000), and the backend API and Socket.IO server run at [http://localhost:5000](http://localhost:5000).

## Available frontend scripts

From `frontend/`:

- `npm start` — run the development server.
- `npm test` — run tests.
- `npm run build` — create a production build.

## Project structure

```text
backend/   Express API, MongoDB models, and Socket.IO handlers
frontend/  React client
```
