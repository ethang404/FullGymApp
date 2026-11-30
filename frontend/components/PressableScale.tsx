import { type ReactNode, useState } from "react";
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SPRING = { damping: 15, stiffness: 400 };

interface PressableScaleProps extends Omit<PressableProps, "style"> {
	style?: StyleProp<ViewStyle>;
	pressedStyle?: StyleProp<ViewStyle>; //style coloring we apply on press
	children: ReactNode;
}

// A Pressable that springs down to 0.97 while held. For primary CTAs / cards.
export function PressableScale({ style, pressedStyle, onPressIn, onPressOut, children, ...rest }: PressableScaleProps) {
	const scale = useSharedValue(1);
	const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
	const [pressed, setPressed] = useState(false);

	// get()/set() rather than `.value`: the React Compiler lint treats assigning to a
	// hook's return value as a mutation, while set() is Reanimated's compiler-friendly API.
	const press = (to: number) => {
		"worklet";
		scale.set(withSpring(to, SPRING));
	};

	return (
		<AnimatedPressable
			{...rest}
			style={[style, pressed && pressedStyle, animatedStyle]}
			onPressIn={(e) => {
				press(0.97);
				setPressed(true);
				onPressIn?.(e);
			}}
			onPressOut={(e) => {
				press(1);
				setPressed(false);
				onPressOut?.(e);
			}}
		>
			{children}
		</AnimatedPressable>
	);
}
