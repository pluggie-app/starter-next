"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { z } from "zod";
import { errorMessage } from "../lib/error-message";
import { Guard } from "./guard";
import { useSignedIn } from "./providers";

const todoSchema = z.object({ id: z.string(), title: z.string(), done: z.boolean().optional() });
type Todo = z.infer<typeof todoSchema>;

export default function Home() {
  return (
    <Guard area="private">
      <Todos />
    </Guard>
  );
}

function Todos() {
  const { client, user } = useSignedIn();
  const todos = useMemo(() => client.collection("todos", todoSchema), [client]);
  const [items, setItems] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems((await todos.list()).items);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [todos]);

  // Reload on every change the feed reports; the unsubscribe runs on unmount.
  useEffect(() => {
    void load();
    return todos.subscribe(() => void load(), { onError: (e) => setError(errorMessage(e)) });
  }, [todos, load]);

  async function add(event: FormEvent) {
    event.preventDefault();
    try {
      await todos.create({ title, done: false, owner: user.id });
      setTitle("");
      await load();
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return (
    <>
      <h1>Todos</h1>
      <p>
        {user.email}{" "}
        <button onClick={() => client.auth.signOut().catch((e) => setError(errorMessage(e)))}>
          Sign out
        </button>
      </p>
      <form onSubmit={(e) => void add(e)}>
        <input
          aria-label="New todo"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <button type="submit">Add</button>
      </form>
      {error !== null && <p role="alert">{error}</p>}
      <ul>
        {items.map((todo) => (
          <li key={todo.id}>{todo.title}</li>
        ))}
      </ul>
    </>
  );
}
