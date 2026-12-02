import { useLocalSearchParams, router } from "expo-router";
import { View, Text, StyleSheet, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import ReorderableList from "react-native-reorderable-list";

import { useTheme } from "@/theme/ThemeProvider";
import { fonts } from "@/theme/typography";
import { toast } from "@/utils/toast";
import { formatMediumDate } from "@/utils/date";
import Screen from "@/components/Screen";
import { ScreenState } from "@/components/ScreenState";
import LoadingScreen from "@/components/LoadingScreen";

export default function GroupCard() {
	const params = useLocalSearchParams<{
		group_id?: string;
	}>();
	const { group_id } = params;

	//const { workout, setWorkout, loading, error, retry } = useWorkout(workout_id, mode);
}
