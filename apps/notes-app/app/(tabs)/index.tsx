import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Button } from "@/components/Button";
import { useTodos } from "@/hooks/useTodos";
import { t } from "@/utils/translation";

export default function HomeScreen() {
	const { todoLists, purge } = useTodos();
	const router = useRouter();
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const positionAnim = useRef(new Animated.Value(0)).current;
	const explanationFadeAnim = useRef(new Animated.Value(0)).current;
	const buttonFadeAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.sequence([
			Animated.timing(fadeAnim, {
				toValue: 1,
				duration: 1000,
				useNativeDriver: true,
			}),
			Animated.timing(positionAnim, {
				toValue: 1,
				duration: 800,
				useNativeDriver: true,
			}),
			Animated.timing(explanationFadeAnim, {
				toValue: 1,
				duration: 600,
				useNativeDriver: true,
			}),
			Animated.timing(buttonFadeAnim, {
				toValue: 1,
				duration: 500,
				useNativeDriver: true,
			}),
		]).start();
	}, [fadeAnim, positionAnim, explanationFadeAnim, buttonFadeAnim]);

	return (
		<View style={styles.container}>
			<Animated.Text
				style={[
					styles.welcomeText,
					{
						opacity: fadeAnim,
						transform: [
							{
								translateY: positionAnim.interpolate({
									inputRange: [0, 1],
									outputRange: [300, 0],
								}),
							},
						],
					},
				]}
			>
				{t("homePage.welcome")}
			</Animated.Text>
			{!todoLists.length && (
				<Animated.Text
					style={[styles.explanationText, { opacity: explanationFadeAnim }]}
				>
					{t("homePage.explanation")}
				</Animated.Text>
			)}
			<Animated.View style={{ opacity: buttonFadeAnim }}>
				<Button
					title={
						todoLists.length
							? t("homePage.createTodo")
							: t("homePage.createTodoFirst")
					}
					onPress={() => router.push("/createTodo")}
				/>
			<Button title="Purge" onPress={() => purge()} />

			</Animated.View>
			{todoLists.map((todoList) => (
				<View key={todoList.id}>
					<Text>{todoList.title}</Text>
				</View>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "white",
		padding: 20,
		alignItems: "center",
	},
	welcomeText: {
		fontSize: 28,
		fontWeight: "bold",
		marginBottom: 20,
		textAlign: "center",
		color: "#333",
	},
	explanationText: {
		fontSize: 18,
		marginBottom: 30,
		textAlign: "center",
		color: "#666",
		lineHeight: 24,
	},
});
