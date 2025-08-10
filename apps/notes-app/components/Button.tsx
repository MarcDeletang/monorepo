import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { tintColorLight } from "@/constants/Colors";

export function Button({
	title,
	onPress,
}: {
	title: string;
	onPress: () => void;
}) {
	return (
		<TouchableOpacity onPress={onPress} style={styles.button}>
			<Text style={styles.buttonText}>{title}</Text>
		</TouchableOpacity>
	);
}

const styles = StyleSheet.create({
	button: {
		backgroundColor: tintColorLight,
		padding: 10,
		borderRadius: 5,
	},
	buttonText: {
		color: "black",
		fontSize: 16,
	},
});
