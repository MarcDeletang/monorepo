import { useAsyncStorage } from "./useAsyncLocalStorage";

export class Task {
	public id: string;
	public text: string;
	public repeats: number;
	public repeatsCompleted: number;

	constructor({
		id,
		text,
		repeats,
		repeatsCompleted,
	}: {
		id?: string;
		text: string;
		repeats?: number;
		repeatsCompleted?: number;
	}) {
		this.id = id ?? Date.now().toString();
		this.text = text;
		this.repeats = repeats ?? 1;
		this.repeatsCompleted = repeatsCompleted ?? 0;
	}

	get completed(): boolean {
		return this.repeatsCompleted >= this.repeats;
	}

	toJSON() {
		return {
			id: this.id,
			text: this.text,
			repeatsCompleted: this.repeatsCompleted,
			repeats: this.repeats,
		};
	}
}

export enum Repeat {
	None = "None",
	Daily = "Daily",
	Weekly = "Weekly",
	Monthly = "Monthly",
	Yearly = "Yearly",
}

export class Todo {
	public id: string;
	private _title: string;
	public dueDate: string;
	public frequency: string;
	public tasks: Task[];

	constructor({
		id,
		title,
		dueDate,
		frequency,
		tasks,
	}: {
		id?: string;
		title: string;
		dueDate: string;
		frequency: string;
		tasks?: Task[];
	}) {
		this._title = title;
		this.dueDate = dueDate;
		this.frequency = frequency;
		this.tasks = tasks ?? [];
		this.id = id ?? Date.now().toString();
	}

	get title() {
		if (this._title) {
			return this._title;
		}
		if (this.tasks.length > 0) {
			return this.tasks[0].text;
		}
		return `List ${this.id}`;
	}

	set title(title: string) {
		this._title = title;
	}

	get isCompleted() {
		if (this.tasks.length === 0) {
			return false;
		}
		return this.tasks.every((todo) => todo.completed);
	}
    
    get completedTasks() {
        return this.tasks.filter((todo) => todo.completed);
    }

    get activeTasks() {
        return this.tasks.filter((todo) => !todo.completed);
    }

	toJSON() {
		return {
			id: this.id,
			title: this.title,
			dueDate: this.dueDate,
			frequency: this.frequency,
			tasks: this.tasks,
		};
	}
}

const mapRawTodos = (rawTodos: Todo[]) => {
	return rawTodos.map((rawTodo) => {
		return new Todo({
			id: rawTodo.id,
			title: rawTodo.title,
			dueDate: rawTodo.dueDate,
			frequency: rawTodo.frequency,
			tasks: rawTodo.tasks?.map(
				(rawTask) =>
					new Task({
						text: rawTask.text,
						repeats: rawTask.repeats,
						repeatsCompleted: rawTask.repeatsCompleted,
						id: rawTask.id,
					}),
			) ?? [],
		});
	});
};

export function useTodos() {
	const { value: rawTodos, setValue: setTodos } = useAsyncStorage<
		Record<string, any>[]
	>("todos", []);
	const todos = mapRawTodos(rawTodos as Todo[]);

	const createTodo = (todo: Todo) => {
		setTodos([...todos, todo]);
	};

	const getTodo = (id: string) => {
		return todos.find((todo) => todo.id === id);
	};

	const updateTodo = (id: string, updatedTodo: Todo) => {
		setTodos(todos.map((list) => (list.id === id ? updatedTodo : list)));
	};

	const addTaskToTodo = (listId: string, task: Task) => {
		console.log("Adding todo to list:", task);
		const todo = getTodo(listId);
		if (todo) {
			// Add new todo at the top, above completed items
			const activeTodos = todo.tasks.filter((t) => !t.completed);
			const completedTodos = todo.tasks.filter((t) => t.completed);
			const updatedTodos = [task, ...activeTodos, ...completedTodos];

			const updatedList = new Todo({
				title: todo.title,
				dueDate: todo.dueDate,
				frequency: todo.frequency,
				tasks: updatedTodos,
			});
			updatedList.id = todo.id; // Preserve the original ID
			console.log("Adding todo to list:", updatedList);
			updateTodo(listId, updatedList);
		}
	};

	const updateTaskInTodo = (
		listId: string,
		todoId: string,
		updates: Partial<Omit<Task, "completed">>,
	) => {
		const todo = getTodo(listId);
		if (todo) {
			const updatedTodos = todo.tasks.map((todo) => {
				if (todo.id === todoId) {
					// Create a new Todo instance with updated values
					const updatedTodo = new Task({
						text: updates.text !== undefined ? updates.text : todo.text,
						repeats:
							updates.repeats ?? todo.repeats,
						repeatsCompleted:
							updates.repeatsCompleted ?? todo.repeatsCompleted,
						id: todo.id,
					});
					// Preserve the original ID
					updatedTodo.id = todo.id;
					return updatedTodo;
				}
				return todo;
			});

			// Reorder todos: active first, then completed
			const activeTodos = updatedTodos.filter((t) => !t.completed);
			const completedTodos = updatedTodos.filter((t) => t.completed);
			const reorderedTodos = [...activeTodos, ...completedTodos];

			const updatedList = new Todo({
				title: todo.title,
				dueDate: todo.dueDate,
				frequency: todo.frequency,
				tasks: reorderedTodos,
			});
			updatedList.id = todo.id; // Preserve the original ID
			updateTodo(listId, updatedList);
		}
	};

	const deleteTask = (todoId: string, taskId: string) => {
		const todo = getTodo(todoId);
		if (todo) {
			const updatedTodos = todo.tasks.filter((todo) => todo.id !== taskId);
			const updatedList = new Todo({
				title: todo.title,
				dueDate: todo.dueDate,
				frequency: todo.frequency,
				tasks: updatedTodos,
			});
			updatedList.id = todo.id; // Preserve the original ID
			updateTodo(todoId, updatedList);
		}
	};

	const purge = () => {
		setTodos([]);
	};

	return {
		todos,
		createTodo,
		getTodo,
		updateTodo,
		addTaskToTodo,
		updateTaskInTodo,
		deleteTask,
		purge,
	};
} 
