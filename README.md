# Scalable Real-Time Chat Application

A simple chat application demonstrating **horizontal scalability** using WebSocket (Socket.IO) and Redis Pub/Sub pattern.

## 🎯 Project Goal

Build a chat app that can scale to multiple servers while keeping all clients synchronized in real-time.

## 🤔 The Problem We're Solving

### Without Redis (Single Server):

```
Client A ──┐
Client B ──┼── Server 1 ── All clients get messages ✅
Client C ──┘
```

But what if we have multiple servers?

### The Scaling Problem:

```
Client A ──┐
Client B ──┼── Server 1
           │
Client C ──┼── Server 2
Client D ──┘
```

❌ **Problem**: If Client A sends a message to Server 1, only Client A and B see it.  
Client C and D (connected to Server 2) won't receive it!

### Our Solution (With Redis Pub/Sub):

```
Client A ──┐                    ┌── Receives all messages
Client B ──┼── Server 1 ──┐    │
           │               │    │
           │            REDIS ──┼── Broadcasts to ALL servers
           │               │    │
Client C ──┼── Server 2 ──┘    │
Client D ──┘                    └── Receives all messages
```

✅ **Solution**: All servers publish messages to Redis, and Redis broadcasts to ALL servers.  
Now all clients (A, B, C, D) receive every message, regardless of which server they're connected to!

---

## 📁 Project Structure

```
websockets/
├── apps/
│   ├── server/          # Backend WebSocket server
│   │   └── src/
│   │       ├── index.ts         # Server entry point
│   │       └── services/
│   │           └── socket.ts    # Socket.IO + Redis logic
│   │
│   └── web/             # Frontend Next.js app
│       ├── app/
│       │   └── page.tsx         # Chat UI
│       └── context/
│           └── SocketProvider.tsx  # WebSocket client logic
│
├── docker-compose.yml   # Redis setup
└── packages/            # Shared configs
```

---

## 🔧 How It Works

### 1. **Backend (`socket.ts`)** - The Server Brain

```typescript
// Two Redis clients needed:
_pub; // Publisher - sends messages TO Redis
_sub; // Subscriber - receives messages FROM Redis
```

**Flow:**

1. Client sends message → Server receives it
2. Server publishes to Redis channel `"MESSAGES"`
3. Redis broadcasts to ALL servers subscribed to `"MESSAGES"`
4. Each server receives from Redis and broadcasts to its connected clients

**Why we need this:**

- Without Redis: Messages only go to clients on the SAME server
- With Redis: Messages reach ALL clients on ALL servers (horizontal scaling!)

### 2. **Frontend (`SocketProvider.tsx`)** - The Client Brain

This is a **React Context** that:

- Creates ONE WebSocket connection per browser tab
- Provides `sendMessage()` function to send messages
- Stores all received `messages` in state
- Automatically reconnects if connection drops

**Why Context Pattern:**

- Avoids creating multiple socket connections
- Any component can access `sendMessage` and `messages`
- Clean separation of WebSocket logic from UI

### 3. **The Chat UI (`page.tsx`)**

Simple form that:

- Uses `useSocket()` hook to get `sendMessage` and `messages`
- Displays all messages in a list
- Sends new messages when you click "Send"

---

## 🚀 Running the Project

### 1. Start Redis (Required for Pub/Sub)

```bash
docker-compose up -d
```

### 2. Start the Backend Server

```bash
cd apps/server
npm run dev
```

Server runs on: `http://localhost:8000`

### 3. Start the Frontend

```bash
cd apps/web
npm run dev
```

Frontend runs on: `http://localhost:3000`

---

## 🧪 Testing Scalability

### Test 1: Multiple Tabs (Same Server)

1. Open `http://localhost:3000` in 2 browser tabs
2. Send a message from Tab 1
3. See it appear in Tab 2 ✅

### Test 2: Multiple Servers (Real Scalability)

1. Start Server 1 on port 8000
2. Start Server 2 on port 8001 (change PORT in .env)
3. Connect Tab 1 to Server 1
4. Connect Tab 2 to Server 2
5. Send message from Tab 1 → Tab 2 receives it ✅

**This proves horizontal scaling works!**

---

## 📚 Key Concepts Explained

### Redis Pub/Sub

- **Publisher**: Sends messages to a channel
- **Subscriber**: Listens to messages from a channel
- **Channel**: Like a "chat room" - we use `"MESSAGES"`
- Multiple servers can subscribe to the same channel!

### WebSocket vs HTTP

- **HTTP**: Client asks → Server responds (one-way, per request)
- **WebSocket**: Open connection, both can send anytime (two-way, real-time)

### Why This Architecture Scales

1. **Stateless Servers**: Any server can handle any client
2. **Shared State**: Redis keeps messages synchronized
3. **Horizontal Scaling**: Add more servers without code changes
4. **Load Balancing**: Distribute clients across servers

---

## 🎓 What You Learned

1. ✅ WebSocket for real-time bidirectional communication
2. ✅ Redis Pub/Sub pattern for distributed systems
3. ✅ Horizontal scaling architecture
4. ✅ React Context for global state management
5. ✅ Docker for running Redis locally

---

## 📦 Tech Stack

- **Frontend**: Next.js, React, Socket.IO Client
- **Backend**: Node.js, Socket.IO Server, ioredis
- **Database**: Redis (Pub/Sub)
- **DevOps**: Docker, Turborepo

---

## 🎯 Why This Project Matters

Real-world chat apps (WhatsApp, Discord, Slack) use this exact pattern to:

- Handle millions of users
- Run on multiple servers globally
- Keep everyone synchronized in real-time

You've built the core architecture that powers these systems! 🚀

---
