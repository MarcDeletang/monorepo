import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { Colors } from "@/constants/Colors";
import { Task, type Todo, useTodos } from "@/hooks/useTodos";

export default function HomeScreen() {
	const router = useRouter();
	const { todos, getTodo, purge } = useTodos();
	// Calculate summary statistics
	const totalLists = todos.length;
	const totalTasks = todos.reduce((sum, list) => sum + list.tasks.length, 0);
	const completedTasks = todos.reduce(
		(sum, todo) => sum + todo.tasks.filter(task => task.completed).length,
		0,
	);

	// useEffect(() => {
	// 	purge();
	// }, [purge]);

	// Categorize lists
	const activeLists = todos.filter((list) => {
		return !list.isCompleted && list.frequency === "None";
	});

	const upcomingLists = todos.filter((list) => {
		const hasActiveTasks = list.tasks.some((todo) => !todo.completed);
		return hasActiveTasks && list.frequency !== "None";
	});

	const repeatingLists = todos.filter((list) => list.frequency !== "None");

	const completedLists = todos.filter((list) =>
		list.tasks.every((todo) => todo.completed),
	);

	const getStatusTag = (list: Todo) => {
		if (list.tasks.every((todo) => todo.completed))
			return { text: "Completed", color: "#e0e0e0", textColor: "#333" };
		if (list.frequency !== "None")
			return { text: "Repeating", color: "#e0e0e0", textColor: "#333" };
		return { text: "Active", color: Colors.tint, textColor: "#fff" };
	};

	const getProgressPercentage = (list: Todo) => {
		const total = list.tasks.length;
		const completed = list.tasks.filter((todo) => todo.completed).length;
		return total > 0 ? Math.round((completed / total) * 100) : 0;
	};

	const renderListCard = (todo: Todo, index: number) => {
		const status = getStatusTag(todo);
		const progress = getProgressPercentage(todo);
		const totalTasks = todo.tasks.length;
		const completedTasks = todo.tasks.filter(
			(todo) => todo.completed,
		).length;

		console.log("renderListCard", todo.title, todo.tasks.length);

		return (
			<View key={todo.id} style={styles.listCard}>
				<View style={styles.cardHeader}>
					<Text style={styles.listTitle}>{todo.title}</Text>
					<View style={[styles.statusTag, { backgroundColor: status.color }]}>
						<Text style={[styles.statusText, { color: status.textColor }]}>
							{status.text}
						</Text>
					</View>
					<TouchableOpacity style={styles.optionsButton}>
						<Ionicons name="ellipsis-vertical" size={20} color="#666" />
					</TouchableOpacity>
				</View>

				<View style={styles.cardDetails}>
					<View style={styles.detailRow}>
						<Ionicons name="calendar-outline" size={16} color="#666" />
						<Text style={styles.detailText}>
							{todo.dueDate || "No due date"}
						</Text>
					</View>
					{todo.frequency !== "None" && (
						<View style={styles.detailRow}>
							<Ionicons name="refresh-outline" size={16} color="#666" />
							<Text style={styles.detailText}>
								{todo.frequency.toLowerCase()}
							</Text>
						</View>
					)}
					{todo.frequency !== "None" && (
						<View style={styles.detailRow}>
							<Ionicons name="time-outline" size={16} color="#666" />
							<Text style={styles.detailText}>
								Next: {todo.dueDate || "Unknown"}
							</Text>
						</View>
					)}
				</View>

				<View style={styles.progressSection}>
					<View style={styles.progressBar}>
						<View style={[styles.progressFill, { width: `${progress}%` }]} />
					</View>
					<Text style={styles.progressText}>{progress}%</Text>
				</View>

				<Text style={styles.taskCount}>
					{completedTasks} of {totalTasks} completed
				</Text>

				<View style={styles.cardActions}>
					<Text style={styles.taskCount}>{totalTasks} tasks</Text>
					<TouchableOpacity
						style={styles.openButton}
						onPress={() => router.push(`/todo/${todo.id}`)}
					>
						<Text style={styles.openButtonText}>Open →</Text>
					</TouchableOpacity>
				</View>
			</View>
		);
	};

	return (
		<ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
			{/* Summary Cards */}
			<View style={styles.summarySection}>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryNumber}>{totalLists}</Text>
					<Text style={styles.summaryLabel}>LISTS</Text>
				</View>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryNumber}>{totalTasks}</Text>
					<Text style={styles.summaryLabel}>TASKS</Text>
				</View>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryNumber}>{completedTasks}</Text>
					<Text style={styles.summaryLabel}>DONE</Text>
				</View>
			</View>

			{/* Create New List Button */}
			<TouchableOpacity
				style={styles.createButton}
				onPress={() => router.push("/createTodo")}
			>
				<Ionicons name="add" size={24} color="#fff" />
				<Text style={styles.createButtonText}>Create New Todo</Text>
			</TouchableOpacity>

			{/* Active Section */}
			{activeLists.length > 0 && (
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Ionicons name="bar-chart-outline" size={20} color="#333" />
						<Text style={styles.sectionTitle}>
							ACTIVE ({activeLists.length})
						</Text>
					</View>
					{activeLists.map(renderListCard)}
				</View>
			)}

			{/* Upcoming Section */}
			{upcomingLists.length > 0 && (
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Ionicons name="calendar-outline" size={20} color="#333" />
						<Text style={styles.sectionTitle}>
							UPCOMING ({upcomingLists.length})
						</Text>
					</View>
					{upcomingLists.map(renderListCard)}
				</View>
			)}

			{/* Repeating Section */}
			{repeatingLists.length > 0 && (
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Ionicons name="refresh-outline" size={20} color="#333" />
						<Text style={styles.sectionTitle}>
							REPEATING ({repeatingLists.length})
						</Text>
					</View>
					{repeatingLists.map(renderListCard)}
				</View>
			)}

			{/* Completed Section */}
			{completedLists.length > 0 && (
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Ionicons name="trash-outline" size={20} color="#333" />
						<Text style={styles.sectionTitle}>
							COMPLETED ({completedLists.length})
						</Text>
					</View>
					{completedLists.map(renderListCard)}
				</View>
			)}

			{/* Empty State */}
			{todos.length === 0 && (
				<View style={styles.emptyState}>
					<Ionicons name="list-outline" size={64} color="#ccc" />
					<Text style={styles.emptyStateTitle}>No Todos Yet</Text>
					<Text style={styles.emptyStateText}>
						Create your first todo list to get started
					</Text>
				</View>
			)}
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "white",
		padding: 20,
	},
	header: {
		marginBottom: 20,
	},
	title: {
		fontSize: 36,
		fontWeight: "bold",
		color: "#333",
		textAlign: "center",
	},
	summarySection: {
		flexDirection: "row",
		justifyContent: "space-around",
		marginBottom: 20,
	},
	summaryCard: {
		alignItems: "center",
		flex: 1,
		padding: 15,
		borderRadius: 10,
		backgroundColor: "#f0f0f0",
	},
	summaryNumber: {
		fontSize: 28,
		fontWeight: "bold",
		color: "#333",
	},
	summaryLabel: {
		fontSize: 16,
		color: "#666",
		marginTop: 5,
	},
	createButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: Colors.tint,
		paddingVertical: 15,
		paddingHorizontal: 30,
		borderRadius: 10,
		marginBottom: 20,
	},
	createButtonText: {
		color: "#fff",
		fontSize: 18,
		fontWeight: "bold",
		marginLeft: 10,
	},
	section: {
		marginBottom: 20,
	},
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 10,
	},
	sectionTitle: {
		fontSize: 20,
		fontWeight: "bold",
		color: "#333",
		marginLeft: 10,
	},
	listCard: {
		backgroundColor: "#fff",
		borderRadius: 10,
		padding: 15,
		marginBottom: 15,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 3,
	},
	cardHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 10,
	},
	listTitle: {
		fontSize: 18,
		fontWeight: "bold",
		color: "#333",
		flex: 1,
	},
	statusTag: {
		paddingVertical: 5,
		paddingHorizontal: 10,
		borderRadius: 5,
		marginLeft: 10,
	},
	statusText: {
		fontSize: 12,
		fontWeight: "bold",
	},
	optionsButton: {
		padding: 5,
	},
	cardDetails: {
		marginBottom: 10,
	},
	detailRow: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 5,
	},
	detailText: {
		fontSize: 14,
		color: "#666",
		marginLeft: 5,
	},
	progressSection: {
		marginBottom: 10,
	},
	progressBar: {
		height: 8,
		backgroundColor: "#e0e0e0",
		borderRadius: 4,
		overflow: "hidden",
	},
	progressFill: {
		height: "100%",
		borderRadius: 4,
		backgroundColor: Colors.tint,
	},
	progressText: {
		fontSize: 14,
		color: "#333",
		textAlign: "right",
		marginTop: 5,
	},
	taskCount: {
		fontSize: 14,
		color: "#666",
		marginTop: 5,
	},
	cardActions: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginTop: 10,
	},
	openButton: {
		backgroundColor: Colors.tint,
		paddingVertical: 8,
		paddingHorizontal: 15,
		borderRadius: 8,
	},
	openButtonText: {
		color: "#fff",
		fontSize: 14,
		fontWeight: "bold",
	},
	emptyState: {
		alignItems: "center",
		paddingVertical: 50,
		backgroundColor: "#f5f5f5",
		borderRadius: 10,
		marginTop: 20,
	},
	emptyStateTitle: {
		fontSize: 24,
		fontWeight: "bold",
		color: "#333",
		marginTop: 15,
	},
	emptyStateText: {
		fontSize: 16,
		color: "#666",
		marginTop: 10,
		textAlign: "center",
		paddingHorizontal: 20,
	},
});
