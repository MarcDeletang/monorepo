import Feather from "@expo/vector-icons/Feather";
import { useLocalSearchParams, useNavigation } from "expo-router";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
	Animated,
	FlatList,
	LayoutAnimation,
	Platform,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	UIManager,
	View,
} from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { Colors } from "@/constants/Colors";
import { useTodos } from "@/hooks/useTodos";

// Enable LayoutAnimation on Android
if (
	Platform.OS === "android" &&
	UIManager.setLayoutAnimationEnabledExperimental
) {
	UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface Todo {
	id: string;
	text: string;
	completed: boolean;
	removing?: boolean;
}

export default function TodoDetailScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const { getTodoList } = useTodos();
	const navigation = useNavigation();
	const [todos, setTodos] = useState<Todo[]>([]);
	const [newTodoText, setNewTodoText] = useState("");
	const [animatingCompleted, setAnimatingCompleted] = useState<Set<string>>(
		new Set(),
	);
	const animatingTodosRef = useRef<Set<string>>(new Set());
	const animatedValues = useRef<{ [key: string]: Animated.Value }>({});
	const completedStrikethroughValues = useRef<{
		[key: string]: Animated.Value;
	}>({});
	const positionAnimValues = useRef<{ [key: string]: Animated.Value }>({});
	const textWidths = useRef<{ [key: string]: number }>({});
	const flatListRef = useRef<FlatList>(null);
	const entranceAnimValues = useRef<{ [key: string]: Animated.Value }>({});

	// Get the current todo list
	const currentTodoList = getTodoList(id || "");

	// Update header title when screen is focused
	useLayoutEffect(() => {
		if (currentTodoList?.title) {
			// Update the header title dynamically
			navigation.setOptions({
				title: currentTodoList.title,
			});
		}
	}, [currentTodoList?.title, navigation]);

	// All todos ordered by completion state
	const allTodos = todos;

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
			Object.values(positionAnimValues.current).forEach((value) => {
				value.stopAnimation();
			});
			Object.values(entranceAnimValues.current).forEach((value) => {
				value.stopAnimation();
			});
		};
	}, []);

	// Clean up animations for removed todos
	useEffect(() => {
		const currentTodoIds = new Set(todos.map((t) => t.id));

		// Clean up animations for todos that no longer exist
		Object.keys(completedStrikethroughValues.current).forEach((id) => {
			if (!currentTodoIds.has(id)) {
				delete completedStrikethroughValues.current[id];
			}
		});

		Object.keys(animatedValues.current).forEach((id) => {
			if (!currentTodoIds.has(id)) {
				delete animatedValues.current[id];
			}
		});

		Object.keys(positionAnimValues.current).forEach((id) => {
			if (!currentTodoIds.has(id)) {
				delete positionAnimValues.current[id];
			}
		});

		Object.keys(entranceAnimValues.current).forEach((id) => {
			if (!currentTodoIds.has(id)) {
				delete entranceAnimValues.current[id];
			}
		});

		// Clean up text widths for removed todos
		Object.keys(textWidths.current).forEach((id) => {
			if (!currentTodoIds.has(id)) {
				delete textWidths.current[id];
			}
		});
	}, [todos]);

	const addTodo = () => {
		if (newTodoText.trim()) {
			const newTodo: Todo = {
				id: Date.now().toString(),
				text: newTodoText.trim(),
				completed: false,
			};

			// Create entrance animation for the new todo
			entranceAnimValues.current[newTodo.id] = new Animated.Value(0);

			// Enable layout animation for smooth insertion
			LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

			// Add new todo at the top, above completed items
			setTodos((prevTodos) => {
				const activeTodos = prevTodos.filter((todo) => !todo.completed);
				const completedTodos = prevTodos.filter((todo) => todo.completed);

				return [newTodo, ...activeTodos, ...completedTodos];
			});

			// Start entrance animation
			setTimeout(() => {
				if (entranceAnimValues.current[newTodo.id]) {
					Animated.timing(entranceAnimValues.current[newTodo.id], {
						toValue: 1,
						duration: 300,
						useNativeDriver: false,
					}).start();
				}
			}, 50);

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

				// Create animated values for this todo if they don't exist
				if (!completedStrikethroughValues.current[id]) {
					completedStrikethroughValues.current[id] = new Animated.Value(0);
				}
				if (!positionAnimValues.current[id]) {
					positionAnimValues.current[id] = new Animated.Value(0);
				}

				// Start fade out animation
				Animated.timing(positionAnimValues.current[id], {
					toValue: 1,
					duration: 400,
					useNativeDriver: false,
				}).start();

				// Animate the completed strikethrough from left to right
				Animated.timing(completedStrikethroughValues.current[id], {
					toValue: 1,
					duration: 800,
					useNativeDriver: false,
				}).start(() => {
					// After strikethrough animation, update state and animate to new position
					setTodos((currentTodos) => {
						const updatedTodos = currentTodos.map((todo) =>
							todo.id === id ? { ...todo, completed: true } : todo,
						);

						// Move completed items to the end
						const activeTodos = updatedTodos.filter((todo) => !todo.completed);
						const completedTodos = updatedTodos.filter(
							(todo) => todo.completed,
						);

						return [...activeTodos, ...completedTodos];
					});

					// After state update, animate the item back in at its new position
					setTimeout(() => {
						Animated.timing(positionAnimValues.current[id], {
							toValue: 0,
							duration: 300,
							useNativeDriver: false,
						}).start(() => {
							// Remove from animating state
							setAnimatingCompleted((prev) => {
								const newSet = new Set(prev);
								newSet.delete(id);
								return newSet;
							});
						});
					}, 100);
				});
			} else {
				// Immediately uncheck and reset animations
				// Reset the animated values
				if (completedStrikethroughValues.current[id]) {
					completedStrikethroughValues.current[id].setValue(0);
				}
				if (positionAnimValues.current[id]) {
					positionAnimValues.current[id].setValue(0);
				}

				// Enable layout animation for smooth transition
				LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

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
				const activeTodos = updatedTodos.filter((todo) => !todo.completed);
				const completedTodos = updatedTodos.filter((todo) => todo.completed);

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

			// Enable layout animation for smooth removal
			LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

			// After animation completes, completely remove the todo
			setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));

			// Clean up references
			animatingTodosRef.current.delete(id);
			delete animatedValues.current[id];
		});
	};

	const renderTodoItem = ({ item }: { item: Todo }) => {
		return (
			<Animated.View
				style={[
					styles.todoItem,
					{
						opacity: Animated.multiply(
							entranceAnimValues.current[item.id] || new Animated.Value(1),
							positionAnimValues.current[item.id]?.interpolate({
								inputRange: [0, 1],
								outputRange: [1, 0.3], // Fade out during completion
							}) || 1,
						),
						transform: [
							{
								scale: Animated.multiply(
									entranceAnimValues.current[item.id]?.interpolate({
										inputRange: [0, 1],
										outputRange: [0.95, 1], // Subtle scale up on entrance
									}) || 1,
									positionAnimValues.current[item.id]?.interpolate({
										inputRange: [0, 1],
										outputRange: [1, 0.95], // Slight scale down during fade
									}) || 1,
								),
							},
						],
					},
				]}
			>
				<TouchableOpacity
					style={styles.todoContent}
					onPress={() => toggleTodo(item.id)}
				>
					<View style={styles.checkboxContainer}>
						<View
							style={[
								styles.checkbox,
								item.completed && styles.checkboxCompleted,
							]}
						>
							{item.completed && <Text style={styles.checkmark}>✓</Text>}
						</View>
					</View>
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
					<Feather name="trash-2" size={20} color="#ff6b6b" />
				</TouchableOpacity>
			</Animated.View>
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
					ref={flatListRef}
					data={allTodos}
					renderItem={renderTodoItem}
					keyExtractor={(item) => item.id}
					scrollEnabled={true}
					showsVerticalScrollIndicator={false}
					ItemSeparatorComponent={() => <View style={styles.separator} />}
					contentContainerStyle={styles.listContentContainer}
					removeClippedSubviews={false}
					getItemLayout={(data, index) => ({
						length: 82, // Updated to match new item height
						offset: 82 * index,
						index,
					})}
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
		paddingHorizontal: 0,
		paddingBottom: 30,
		paddingTop: 10,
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
		paddingHorizontal: 20,
		minHeight: 70,
		backgroundColor: "#ffffff",
		borderRadius: 12,
		marginHorizontal: 20,
		marginVertical: 6,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.08,
		shadowRadius: 8,
		elevation: 3,
		borderWidth: 1,
		borderColor: "#f0f0f0",
	},
	todoContent: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
		marginRight: 15,
	},
	checkboxContainer: {
		marginRight: 15,
	},
	checkbox: {
		width: 24,
		height: 24,
		borderRadius: 12,
		borderWidth: 2,
		borderColor: "#e0e0e0",
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#ffffff",
	},
	checkboxCompleted: {
		backgroundColor: Colors.tint,
		borderColor: Colors.tint,
	},
	checkmark: {
		color: "#ffffff",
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
		color: "#2c3e50",
		lineHeight: 22,
		fontWeight: "500",
	},
	todoTextCompleted: {
		textDecorationLine: "line-through",
		color: "#95a5a6",
		opacity: 0.8,
	},
	strikethrough: {
		position: "absolute",
		top: "50%",
		left: 0,
		height: 2,
		backgroundColor: "#ff6b6b",
		transform: [{ translateY: -1 }],
		borderRadius: 1,
	},
	completedStrikethrough: {
		position: "absolute",
		top: "50%",
		left: 0,
		height: 2,
		backgroundColor: "#95a5a6",
		transform: [{ translateY: -1 }],
		borderRadius: 1,
	},
	deleteButton: {
		width: 36,
		height: 36,
		backgroundColor: "#fff5f5",
		borderRadius: 18,
		justifyContent: "center",
		alignItems: "center",
		borderWidth: 1,
		borderColor: "#ffe0e0",
	},
	deleteButtonText: {
		justifyContent: "center",
		alignItems: "center",
	},

	separator: {
		height: 8,
		backgroundColor: "transparent",
	},
	listContentContainer: {
		paddingBottom: 50,
		paddingTop: 10,
	},
});
