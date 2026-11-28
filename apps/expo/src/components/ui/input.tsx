import type { ComponentPropsWithRef } from "react";
import { Platform, TextInput, type TextInputKeyPressEvent } from "react-native";
import { type TypographyProps, useTypography } from "./typography";

export type InputProps = ComponentPropsWithRef<typeof TextInput> &
	TypographyProps & {
		/** On web, asks the field's owning sheet to dismiss. */
		onEscape?: () => void;
	};

export function Input({
	size = "body",
	emphasized = false,
	className = "",
	placeholderTextColorClassName,
	onEscape,
	onKeyPress,
	...props
}: InputProps) {
	const typography = useTypography(size, emphasized);
	const isWeb = Platform.OS === "web";

	// React Native Web stops keydown propagation but still invokes onKeyPress.
	function handleKeyPress(event: TextInputKeyPressEvent) {
		onKeyPress?.(event);
		// Matches React Native Web's IME guard: an editor reports keyCode 229 while composing.
		const nativeEvent =
			event.nativeEvent as TextInputKeyPressEvent["nativeEvent"] & {
				isComposing?: boolean;
				keyCode?: number;
			};
		if (
			nativeEvent.key !== "Escape" ||
			event.defaultPrevented ||
			nativeEvent.isComposing ||
			nativeEvent.keyCode === 229
		) {
			return;
		}
		event.preventDefault();
		onEscape?.();
	}

	return (
		<TextInput
			blurOnSubmit={isWeb ? false : undefined}
			onKeyPress={isWeb && onEscape ? handleKeyPress : onKeyPress}
			// CSS resolves the web default as soon as the stylesheet attaches.
			placeholderTextColor={
				isWeb && !placeholderTextColorClassName
					? "var(--color-input-placeholder)"
					: undefined
			}
			placeholderTextColorClassName={
				placeholderTextColorClassName ??
				(isWeb ? undefined : "accent-input-placeholder")
			}
			selectionColorClassName="accent-control-hover"
			cursorColorClassName="accent-label-primary"
			underlineColorAndroidClassName="accent-transparent"
			{...props}
			className={["app-input web:app-selection", typography, className].join(
				" ",
			)}
		/>
	);
}
