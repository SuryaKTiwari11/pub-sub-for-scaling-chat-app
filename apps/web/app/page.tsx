"use client";
import { useState } from "react";
import { useSocket } from "../context/SocketProvider";
import styles from "./page.module.css";

export default function Page() {
  const { sendMessage, messages } = useSocket();
  const [message, setMessage] = useState("");

  const onChange = (e) => {
    setMessage(e.target.value);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      sendMessage(message);
      setMessage("");
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <h1 style={{ textAlign: "center" }}>WebSocket Chat</h1>
        <form
          onSubmit={onSubmit}
          style={{ display: "flex", gap: 8, marginBottom: 16 }}
        >
          <input
            type="text"
            name="message"
            placeholder="Enter your message"
            value={message}
            onChange={onChange}
            className={styles.input}
            autoComplete="off"
          />
          <button type="submit" className={styles.button}>
            Send
          </button>
        </form>
        <section style={{ width: "100%" }}>
          <h2>Messages:</h2>
          <div style={{ width: "100%" }}>
            {messages.length === 0 ? (
              <p style={{ color: "#666" }}>No messages yet...</p>
            ) : (
              <ol style={{ padding: 0, margin: 0, listStyle: "none" }}>
                {messages.map((msg, index) => (
                  <li key={index}>
                    <div className={styles.messageBox}>{msg}</div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
