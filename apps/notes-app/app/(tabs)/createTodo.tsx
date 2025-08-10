import Feather from "@expo/vector-icons/Feather";
import React, { useEffect, useRef, useState } from "react";
import {
	Animated,
	FlatList,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";

import { ThemedText } from "@/components/ThemedText";

interface Todo {
	id: string;
	text: string;
	completed: boolean;
	removing?: boolean;
	isRemoved?: boolean;
}

export default function CreateTodoScreen() {
	const [todos, setTodos] = useState<Todo[]>([]);
	const [newTodoText, setNewTodoText] = useState("");
	const [removedTodos, setRemovedTodos] = useState<Todo[]>([]);
	const [animatingCompleted, setAnimatingCompleted] = useState<Set<string>>(
		new Set(),
	);
	const animatingTodosRef = useRef<Set<string>>(new Set());
	const animatedValues = useRef<{ [key: string]: Animated.Value }>({});
	const completedStrikethroughValues = useRef<{
		[key: string]: Animated.Value;
	}>({});
	const textWidths = useRef<{ [key: string]: number }>({});

	// Combine active and removed todos for the single FlatList, ordered by state
	const allTodos = [
		...todos.map((todo) => ({ ...todo, isRemoved: false })),
		...removedTodos.map((todo) => ({ ...todo, isRemoved: true })),
	];

	// Clean up animations when todos are removed or component unmounts
	useEffect(() => {
		return () => {
			// Clean up all animated values on unmount
			Object.values(completedStrikethroughValues.current).forEach((value) => {
				value.stopAnimation();
			});
			Object.values(animatedValues.current).forEach((value) => {
				value.stopAnimation();
			});
		};
	}, []);

	// Clean up animations for removed todos
	useEffect(() => {
		const currentTodoIds = new Set(todos.map((t) => t.id));
		const currentRemovedIds = new Set(removedTodos.map((t) => t.id));

		// Clean up animations for todos that no longer exist
		Object.keys(completedStrikethroughValues.current).forEach((id) => {
			if (!currentTodoIds.has(id) && !currentRemovedIds.has(id)) {
				delete completedStrikethroughValues.current[id];
			}
		});

		Object.keys(animatedValues.current).forEach((id) => {
			if (!currentTodoIds.has(id) && !currentRemovedIds.has(id)) {
				delete animatedValues.current[id];
			}
		});

		// Clean up text widths for removed todos
		Object.keys(textWidths.current).forEach((id) => {
			if (!currentTodoIds.has(id) && !currentRemovedIds.has(id)) {
				delete textWidths.current[id];
			}
		});
	}, [todos, removedTodos]);

	const addTodo = () => {
		if (newTodoText.trim()) {
			const newTodo: Todo = {
				id: Date.now().toString(),
				text: newTodoText.trim(),
				completed: false,
			};
			
			// Add new todo at the top, above completed items
			setTodos(prevTodos => {
				const activeTodos = prevTodos.filter(todo => !todo.completed);
				const completedTodos = prevTodos.filter(todo => todo.completed);
				
				return [newTodo, ...activeTodos, ...completedTodos];
			});
			
			setNewTodoText("");
		}
	};

	const toggleTodo = (id: string) => {
		// Check if this todo is already being animated
		if (animatingCompleted.has(id) || animatingTodosRef.current.has(id)) {
			return; // Prevent multiple simultaneous animations
		}

		// Use functional state update to get the current state
		setTodos((prevTodos) => {
			const todo = prevTodos.find((t) => t.id === id);
			if (!todo) return prevTodos;

			const newCompleted = !todo.completed;

			// Animate completed strikethrough first
			if (newCompleted) {
				// Mark as animating immediately
				setAnimatingCompleted((prev) => new Set(prev).add(id));

				// Create animated value for this todo if it doesn't exist
				if (!completedStrikethroughValues.current[id]) {
					completedStrikethroughValues.current[id] = new Animated.Value(0);
				}

				// Animate the completed strikethrough from left to right
				Animated.timing(completedStrikethroughValues.current[id], {
					toValue: 1,
					duration: 800,
					useNativeDriver: false,
				}).start(() => {
					// Only update the todo state after animation completes
					// Use functional update to ensure we have the latest state
					setTodos((currentTodos) => {
						const updatedTodos = currentTodos.map((todo) =>
							todo.id === id ? { ...todo, completed: true } : todo,
						);
						
						// Move completed items to the end
						const activeTodos = updatedTodos.filter(todo => !todo.completed);
						const completedTodos = updatedTodos.filter(todo => todo.completed);
						
						return [...activeTodos, ...completedTodos];
					});
					
					// Remove from animating state
					setAnimatingCompleted((prev) => {
						const newSet = new Set(prev);
						newSet.delete(id);
						return newSet;
					});
				});
			} else {
				// Immediately uncheck and reset animation
				// Reset the animated value
				if (completedStrikethroughValues.current[id]) {
					completedStrikethroughValues.current[id].setValue(0);
				}

				// Remove from animating state
				setAnimatingCompleted((prev) => {
					const newSet = new Set(prev);
					newSet.delete(id);
					return newSet;
				});
			}

			// Return the updated todos immediately for unchecking
			if (!newCompleted) {
				const updatedTodos = prevTodos.map((todo) =>
					todo.id === id ? { ...todo, completed: false } : todo,
				);
				
				// Move unchecked items back to the top
				const activeTodos = updatedTodos.filter(todo => !todo.completed);
				const completedTodos = updatedTodos.filter(todo => todo.completed);
				
				return [...activeTodos, ...completedTodos];
			}

			// For checking, return the same state (will be updated after animation)
			return prevTodos;
		});
	};

	const deleteTodo = (id: string) => {
		// Check if this todo is already being animated - allow cancellation
		if (animatingTodosRef.current.has(id)) {
			return;
		}

		// Find the todo before marking it as removing
		const todoToRemove = todos.find((todo) => todo.id === id);
		if (!todoToRemove) return;

		// Mark this todo as being animated
		animatingTodosRef.current.add(id);

		console.log("Starting deletion for todo:", id);

		// Mark the todo as removing and start animation
		setTodos((prevTodos) =>
			prevTodos.map((todo) =>
				todo.id === id ? { ...todo, removing: true } : todo,
			),
		);

		// Create animated value for this todo if it doesn't exist
		if (!animatedValues.current[id]) {
			animatedValues.current[id] = new Animated.Value(0);
		}

		// Animate the strikethrough from left to right
		Animated.timing(animatedValues.current[id], {
			toValue: 1,
			duration: 500,
			useNativeDriver: false,
		}).start(() => {
			console.log("Animation completed for todo:", id);

			// After animation completes, move the todo to removed list
			setRemovedTodos((prevRemoved) => [
				...prevRemoved,
				{ ...todoToRemove, completed: false, removing: false, isRemoved: true },
			]);
			setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));

			// Clean up references
			animatingTodosRef.current.delete(id);
			delete animatedValues.current[id];
		});
	};

	const restoreTodo = (id: string) => {
		const todo = removedTodos.find(t => t.id === id);
		if (!todo) return;

		setRemovedTodos(removedTodos.filter(t => t.id !== id));
		
		// Restore todo without completed status and place at top
		setTodos(prevTodos => {
			const activeTodos = prevTodos.filter(t => !t.completed);
			const completedTodos = prevTodos.filter(t => t.completed);
			
			// Create restored todo with completed: false
			const restoredTodo = { ...todo, isRemoved: false, completed: false };
			
			return [restoredTodo, ...activeTodos, ...completedTodos];
		});
	};

	const renderTodoItem = ({ item }: { item: Todo }) => {
		if (item.isRemoved) {
			return (
				<View style={styles.todoItem}>
					<View style={styles.todoContent}>
						<View style={styles.textContainer}>
							<ThemedText style={[styles.todoText, styles.todoTextRemoved]}>
								{item.text}
							</ThemedText>
						</View>
					</View>
					<TouchableOpacity
						style={styles.restoreButton}
						onPress={() => restoreTodo(item.id)}
					>
						<ThemedText style={styles.restoreButtonText}>↺</ThemedText>
					</TouchableOpacity>
				</View>
			);
		}

		return (
			<View style={styles.todoItem}>
				<TouchableOpacity
					style={styles.todoContent}
					onPress={() => toggleTodo(item.id)}
				>
					<View style={styles.textContainer}>
						<View style={styles.textWrapper}>
							<Text
								style={[
									styles.todoText,
									(item.completed || animatingCompleted.has(item.id)) &&
										styles.todoTextCompleted,
								]}
								onLayout={(event) => {
									textWidths.current[item.id] = event.nativeEvent.layout.width;
								}}
							>
								{item.text}
							</Text>
							{/* Completed strikethrough animation */}
							{(item.completed || animatingCompleted.has(item.id)) && (
								<Animated.View
									style={[
										styles.completedStrikethrough,
										{
											width:
												completedStrikethroughValues.current[
													item.id
												]?.interpolate({
													inputRange: [0, 1],
													outputRange: [0, textWidths.current[item.id] || 0],
												}) || 0,
										},
									]}
								/>
							)}
							{/* Deletion strikethrough animation */}
							{item.removing && (
								<Animated.View
									style={[
										styles.strikethrough,
										{
											width:
												animatedValues.current[item.id]?.interpolate({
													inputRange: [0, 1],
													outputRange: [0, textWidths.current[item.id] || 0],
												}) || 0,
										},
									]}
								/>
							)}
						</View>
					</View>
				</TouchableOpacity>

				<TouchableOpacity
					style={styles.deleteButton}
					onPress={() => deleteTodo(item.id)}
					disabled={false}
				>
					<ThemedText style={styles.deleteButtonText}>
						<Feather name="trash-2" size={24} color="black" />
					</ThemedText>
				</TouchableOpacity>
			</View>
		);
	};

	return (
		<View style={styles.container}>
			{/* TODO Section */}
			<View style={styles.todoSection}>
				<View style={styles.inputContainer}>
					<TextInput
						style={styles.input}
						value={newTodoText}
						onChangeText={setNewTodoText}
						placeholder="Add a new task..."
						placeholderTextColor="#999"
						onSubmitEditing={addTodo}
					/>
					<TouchableOpacity style={styles.addButton} onPress={addTodo}>
						<ThemedText style={styles.addButtonText}>+</ThemedText>
					</TouchableOpacity>
				</View>
			</View>

			{/* Single List Section */}
			<View style={styles.section}>
				<FlatList
					data={allTodos}
					renderItem={renderTodoItem}
					keyExtractor={(item) => item.id}
					scrollEnabled={true}
					showsVerticalScrollIndicator={false}
					ItemSeparatorComponent={() => <View style={styles.separator} />}
					contentContainerStyle={styles.listContentContainer}
				/>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#fff",
	},
	todoSection: {
		marginTop: 20,
		paddingHorizontal: 20,
		alignItems: "center",
	},
	inputContainer: {
		flexDirection: "row",
		alignItems: "center",
		width: "100%",
		maxWidth: 400,
		gap: 15,
	},
	input: {
		flex: 1,
		height: 50,
		borderWidth: 1,
		borderColor: "#ddd",
		borderRadius: 8,
		paddingHorizontal: 15,
		fontSize: 16,
		backgroundColor: "#fff",
		color: "#333",
	},
	addButton: {
		width: 50,
		height: 50,
		backgroundColor: "#000",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
	},
	addButtonText: {
		color: "#fff",
		fontSize: 24,
		fontWeight: "bold",
	},
	section: {
		flex: 1,
		paddingHorizontal: 20,
		paddingBottom: 30,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
		marginBottom: 15,
		textTransform: "uppercase",
	},
	todoItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: 16,
		paddingHorizontal: 15,
		minHeight: 60,
	},
	todoContent: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
		marginRight: 10,
	},
	checkmark: {
		color: "#fff",
		fontSize: 14,
		fontWeight: "bold",
	},
	textContainer: {
		flex: 1,
		justifyContent: "center",
	},
	textWrapper: {
		position: "relative",
		alignSelf: "flex-start",
		width: "auto",
	},
	todoText: {
		fontSize: 16,
		color: "#333",
		lineHeight: 22,
		fontWeight: "500",
	},
	todoTextCompleted: {
		textDecorationLine: "line-through",
		color: "#999",
		opacity: 0.7,
	},
	todoTextRemoved: {
		textDecorationLine: "line-through",
		opacity: 0.6,
		color: "#666",
		fontWeight: "400",
	},
	strikethrough: {
		position: "absolute",
		top: "50%",
		left: 0,
		height: 2,
		backgroundColor: "#ff6b6b",
		transform: [{ translateY: -1 }],
	},
	completedStrikethrough: {
		position: "absolute",
		top: "50%",
		left: 0,
		height: 2,
		backgroundColor: "#999",
		transform: [{ translateY: -1 }],
	},
	deleteButton: {
		width: 32,
		height: 32,
		backgroundColor: "transparent",
		borderRadius: 16,
		justifyContent: "center",
		alignItems: "center",
	},
	deleteButtonText: {
		justifyContent: "center",
		alignItems: "center",
	},
	restoreButton: {
		width: 32,
		height: 32,
		backgroundColor: "#4CAF50",
		borderRadius: 16,
		justifyContent: "center",
		alignItems: "center",
	},
	restoreButtonText: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "bold",
	},
	actionButtons: {
		flexDirection: "row",
		gap: 10,
		alignItems: "center",
	},
	separator: {
		height: 1,
		backgroundColor: "#e0e0e0",
		marginHorizontal: 20,
	},
	listContentContainer: {
		paddingBottom: 50, // Add padding to the bottom of the list content
	},
});
