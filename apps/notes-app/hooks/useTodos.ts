import { useAsyncStorage } from "./useAsyncLocalStorage";

export function useTodos() {
    const { value: todos, setValue: setTodos } = useAsyncStorage("todos", []);

    return { todos, setTodos };
}