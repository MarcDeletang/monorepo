import { useAsyncStorage } from "./useAsyncLocalStorage";

export interface Todo {
    id: string;
    text: string;
    repeats: number;
    validated: number;
}

export enum Repeat {
    None = 'None',
    Daily = 'Daily',
    Weekly = 'Weekly',
    Monthly = 'Monthly',
    Yearly = 'Yearly',
}

export class TodoList {
    public id: string;
    constructor(private _title: string, public dueDate: string, public frequency: string, public todos: Todo[]) {
        this.id = Date.now().toString();
    }

    get title() {
        if (this._title) {
            return this._title;
        }
        if (this.todos.length > 0) {
            return this.todos[0].text;
        }
        return `List ${this.id}`;
    }

    set title(title: string) {
        this._title = title;
    }

    get isCompleted() {
        if (this.todos.length === 0) {
            return false;
        }
        return this.todos.every((todo) => todo.validated > todo.repeats);
    }

    toJSON() {
        return {
            id: this.id,
            title: this.title,
            dueDate: this.dueDate,
            frequency: this.frequency,
            todos: this.todos
        }
    }
}

export function useTodos() {
    const { value: todoLists, setValue: setTodoLists } = useAsyncStorage<TodoList[]>("todoLists", []);

    const createTodoList = (todoList: TodoList) => {
        setTodoLists([...todoLists, todoList]);
    }

    const getTodoList = (id: string) => {
        return todoLists.find((todoList) => todoList.id === id);
    }

    const purge = () => {
        setTodoLists([]);
    }
    return { todoLists, createTodoList, getTodoList, purge };
}