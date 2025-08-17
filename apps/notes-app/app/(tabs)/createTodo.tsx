import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
	Modal,
	ScrollView,
	StyleSheet,
	Switch,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import DateTimePicker from "react-native-ui-datepicker";
import { Repeat, TodoList, useTodos } from "@/hooks/useTodos";
import { Colors } from "../../constants/Colors";

export default function CreateTodo() {
	const { createTodoList } = useTodos();
	const [listTitle, setListName] = useState("");
	const [selectedDate, setSelectedDate] = useState("");
	const [isRepeatable, setIsRepeatable] = useState(false);
	const [frequency, setFrequency] = useState(Repeat.Daily);
	const [selectedDatePreset, setSelectedDatePreset] = useState("");
	const [showFrequencyDropdown, setShowFrequencyDropdown] = useState(false);
	const [showCalendar, setShowCalendar] = useState(false);
	const router = useRouter();

	const datePresets = ["Today", "This Week", "This Month"];
	const frequencyOptions = [
		Repeat.Daily,
		Repeat.Weekly,
		Repeat.Monthly,
		Repeat.Yearly,
	];

	const handleDatePreset = (preset: string) => {
		setSelectedDatePreset(preset);
		setSelectedDate(""); // Clear custom date when preset is selected
	};

	const handleCreateList = () => {
		// Handle list creation logic here
		console.log("Creating list:", {
			listName: listTitle,
			selectedDate,
			selectedDatePreset,
			isRepeatable,
			frequency,
		});
		const todoList = new TodoList(
			listTitle,
			selectedDate,
			!isRepeatable ? Repeat.None : frequency,
			[],
		);
		createTodoList(todoList);
		router.push(`/todo/${todoList.id}`);
	};

	const selectFrequency = (option: Repeat) => {
		console.log("Selecting frequency:", option); // Debug log
		setFrequency(option);
		setShowFrequencyDropdown(false);
	};

	const handleDateSelect = (date: any) => {
		console.log("Date selection received:", date);
		try {
			if (date && date.date) {
				// The date object from react-native-ui-datepicker has a nested date property
				console.log("Processing date.date:", date.date);
				const selectedDateObj = dayjs(date.date);
				console.log("Parsed date object:", selectedDateObj);
				if (selectedDateObj.isValid()) {
					const formattedDate = selectedDateObj.format("MMM D");
					console.log("Formatted date:", formattedDate);
					setSelectedDate(formattedDate);
					setSelectedDatePreset(""); // Clear preset when custom date is selected
				} else {
					console.log("Invalid date object");
				}
			} else {
				console.log("No date.date property found in:", date);
			}
		} catch (error) {
			console.log("Error handling date selection:", error);
		}
		setShowCalendar(false);
	};

	const openCalendar = () => {
		setShowCalendar(true);
	};

	return (
		<ScrollView style={styles.container}>
			<View style={styles.content}>
				{/* List Name Section */}
				<View style={styles.section}>
					<TextInput
						style={styles.input}
						placeholder="Enter list name..."
						placeholderTextColor="#9CA3AF"
						value={listTitle}
						onChangeText={setListName}
					/>
				</View>

				{/* Due Date Section */}
				<View style={styles.section}>
					<Text style={styles.label}>DUE DATE</Text>

					{/* Date Buttons - 4 buttons in one row */}
					<View style={styles.dateButtonsContainer}>
						{datePresets.map((preset) => (
							<TouchableOpacity
								key={preset}
								style={[
									styles.dateButton,
									selectedDatePreset === preset && styles.dateButtonSelected,
								]}
								onPress={() => handleDatePreset(preset)}
							>
								<Text
									style={[
										styles.dateButtonText,
										selectedDatePreset === preset &&
											styles.dateButtonTextSelected,
									]}
								>
									{preset}
								</Text>
							</TouchableOpacity>
						))}

						{/* Custom Date Button */}
						<TouchableOpacity
							style={[
								styles.dateButton,
								selectedDate &&
									!selectedDatePreset &&
									styles.dateButtonSelected,
							]}
							onPress={openCalendar}
						>
							<Text
								style={[
									styles.dateButtonText,
									selectedDate &&
										!selectedDatePreset &&
										styles.dateButtonTextSelected,
								]}
							>
								{selectedDate || "Date"}
							</Text>
							<Ionicons
								name="calendar-outline"
								size={16}
								color={
									selectedDate && !selectedDatePreset ? "#FFFFFF" : "#6B7280"
								}
							/>
						</TouchableOpacity>
					</View>
				</View>

				{/* Repeatable Section */}
				<View style={styles.section}>
					<View style={styles.repeatableHeader}>
						<Text style={styles.label}>REPEAT</Text>
						<Switch
							value={isRepeatable}
							onValueChange={setIsRepeatable}
							trackColor={{ false: "#E5E7EB", true: Colors.tint }}
							thumbColor={isRepeatable ? "#FFFFFF" : "#FFFFFF"}
						/>
					</View>

					{isRepeatable && (
						<>
							<Text style={styles.subLabel}>Frequency</Text>
							<TouchableOpacity
								style={styles.dropdownButton}
								onPress={() => setShowFrequencyDropdown(true)}
							>
								<Text style={styles.dropdownButtonText}>{frequency}</Text>
								<Ionicons name="chevron-down" size={20} color="#6B7280" />
							</TouchableOpacity>
						</>
					)}
				</View>

				{/* Create List Button */}
				<TouchableOpacity
					style={styles.createButton}
					onPress={handleCreateList}
				>
					<Text style={styles.createButtonText}>Create List</Text>
					<Ionicons name="arrow-forward" size={20} color="#6B7280" />
				</TouchableOpacity>
			</View>

			{/* Frequency Dropdown Modal */}
			<Modal
				visible={showFrequencyDropdown}
				transparent={true}
				animationType="fade"
				onRequestClose={() => setShowFrequencyDropdown(false)}
			>
				<TouchableOpacity
					style={styles.modalOverlay}
					activeOpacity={1}
					onPress={() => setShowFrequencyDropdown(false)}
				>
					<View style={styles.dropdownModal}>
						{frequencyOptions.map((option, index) => (
							<TouchableOpacity
								key={option}
								style={[
									styles.dropdownOption,
									frequency === option && styles.dropdownOptionSelected,
									index === 0 && styles.dropdownOptionFirst,
									index === frequencyOptions.length - 1 &&
										styles.dropdownOptionLast,
								]}
								onPress={() => selectFrequency(option)}
							>
								<Text
									style={[
										styles.dropdownOptionText,
										frequency === option && styles.dropdownOptionTextSelected,
									]}
								>
									{option}
								</Text>
								{frequency === option && (
									<Ionicons name="checkmark" size={20} color={Colors.tint} />
								)}
							</TouchableOpacity>
						))}
					</View>
				</TouchableOpacity>
			</Modal>

			{/* Calendar Picker Modal */}
			<Modal
				visible={showCalendar}
				transparent={true}
				animationType="fade"
				onRequestClose={() => setShowCalendar(false)}
			>
				<TouchableOpacity
					style={styles.modalOverlay}
					activeOpacity={1}
					onPress={() => setShowCalendar(false)}
				>
					<DateTimePicker
						mode="single"
						date={new Date()}
						onChange={handleDateSelect}
						style={styles.calendarPicker}
					/>
				</TouchableOpacity>
			</Modal>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#FFFFFF",
	},
	content: {
		padding: 20,
	},
	section: {
		marginBottom: 24,
	},
	label: {
		fontSize: 12,
		fontWeight: "600",
		color: "#374151",
		marginBottom: 8,
		textTransform: "uppercase",
		letterSpacing: 0.5,
	},
	subLabel: {
		fontSize: 14,
		fontWeight: "500",
		color: "#374151",
		marginBottom: 8,
		marginTop: 16,
	},
	input: {
		borderWidth: 1,
		borderColor: "#E5E7EB",
		borderRadius: 8,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: 16,
		color: "#374151",
		backgroundColor: "#FFFFFF",
	},

	dateButtonsContainer: {
		flexDirection: "row",
		gap: 12,
		marginTop: 8,
	},
	dateButton: {
		flex: 1,
		borderWidth: 1,
		borderColor: "#E5E7EB",
		borderRadius: 8,
		paddingHorizontal: 12,
		paddingVertical: 12,
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		minHeight: 44,
	},
	dateButtonSelected: {
		borderColor: Colors.tint,
		backgroundColor: Colors.tint,
	},
	dateButtonText: {
		fontSize: 14,
		fontWeight: "500",
		color: "#374151",
		textAlign: "center",
	},
	dateButtonTextSelected: {
		color: "#FFFFFF",
	},
	repeatableHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	dropdownContainer: {
		position: "relative",
		zIndex: 10,
	},
	dropdownButton: {
		borderWidth: 1,
		borderColor: "#E5E7EB",
		borderRadius: 8,
		paddingHorizontal: 16,
		paddingVertical: 12,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
	},
	dropdownButtonText: {
		fontSize: 16,
		color: "#374151",
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.5)",
		justifyContent: "center",
		alignItems: "center",
	},
	dropdownModal: {
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		width: "80%",
		maxWidth: 300,
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 4,
		elevation: 5,
		overflow: "hidden",
	},
	dropdownOption: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 16,
		paddingHorizontal: 20,
		borderBottomWidth: 1,
		borderBottomColor: "#F3F4F6",
		backgroundColor: "#FFFFFF",
	},
	dropdownOptionSelected: {
		backgroundColor: "#F3F4F6",
	},
	dropdownOptionText: {
		fontSize: 16,
		color: "#374151",
		flex: 1,
	},
	dropdownOptionTextSelected: {
		fontWeight: "600",
		color: Colors.tint,
	},
	dropdownOptionFirst: {
		borderTopLeftRadius: 12,
		borderTopRightRadius: 12,
	},
	dropdownOptionLast: {
		borderBottomLeftRadius: 12,
		borderBottomRightRadius: 12,
	},
	createButton: {
		backgroundColor: "#F3F4F6",
		borderRadius: 8,
		paddingVertical: 16,
		paddingHorizontal: 20,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	createButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#6B7280",
	},
	calendarPicker: {
		width: "100%",
		height: "50%",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 4,
		elevation: 5,
	},
});
