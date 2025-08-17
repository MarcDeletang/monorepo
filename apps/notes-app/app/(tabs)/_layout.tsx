import { Drawer } from "expo-router/drawer";
import React from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";

export default function DrawerLayout() {
	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<Drawer
				screenOptions={{
					headerShown: true,
					headerTintColor: Colors.tint,
					drawerActiveTintColor: Colors.tint,
					drawerInactiveTintColor: Colors.textBlack,
					drawerStyle: {
						backgroundColor: Colors.background,
					},
					drawerItemStyle: {
						// Hide any automatically added screens
						display: "none",
					},
				}}
			>
				<Drawer.Screen
					name="index"
					options={{
						title: "Home",
						drawerLabel: "Home",
						drawerIcon: ({ color }) => (
							<IconSymbol size={24} name="house.fill" color={color} />
						),
						drawerItemStyle: {
							display: "flex",
						},
					}}
				/>
				<Drawer.Screen
					name="createTodo"
					options={{
						title: "New list",
						drawerLabel: "Create a new todo",
						drawerIcon: ({ color }) => (
							<IconSymbol size={24} name="paperplane.fill" color={color} />
						),
						drawerItemStyle: {
							display: "flex",
						},
					}}
				/>
			</Drawer>
		</GestureHandlerRootView>
	);
}
