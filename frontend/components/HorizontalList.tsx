import { FlatList, type ListRenderItem, type StyleProp, type ViewStyle } from "react-native";

interface HorizontalListProps<T> {
	data: readonly T[];
	renderItem: ListRenderItem<T>;
	keyExtractor: (item: T) => string;
	/** Space between items. */
	gap?: number;
	/** Side padding so the first/last item lines up with the screen's content (put the list outside any padded View). */
	inset?: number;
	/** The item width + gap, to snap card by card. Leave out for free scrolling. */
	snapInterval?: number;
	style?: StyleProp<ViewStyle>;
}

// A horizontally scrolling row (squads, avatars, suggestions). FlatList, so only the visible items
// Items need a fixed width - a horizontal list has no width for flex: 1 to fill.
export function HorizontalList<T>({ data, renderItem, keyExtractor, gap = 12, inset = 16, snapInterval, style }: HorizontalListProps<T>) {
	return (
		<FlatList
			horizontal
			data={data}
			renderItem={renderItem}
			keyExtractor={keyExtractor}
			showsHorizontalScrollIndicator={false}
			contentContainerStyle={{ gap, paddingHorizontal: inset }}
			snapToInterval={snapInterval}
			snapToAlignment="start"
			decelerationRate={snapInterval ? "fast" : "normal"}
			style={style}
		/>
	);
}
