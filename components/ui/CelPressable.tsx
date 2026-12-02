import React from "react";
import {
  Pressable,
  type PressableProps,
  StyleSheet,
  type ViewStyle,
} from "react-native";

/**
 * Anime / cel "sticker" edge: an ink outline with a thicker bottom lip
 * instead of a soft drop shadow. Works identically on iOS and Android.
 */
export const CEL_EDGE = "border-2 border-sky-900 border-b-4";

interface CelPressableProps extends Omit<PressableProps, "style" | "children"> {
  className?: string;
  style?: ViewStyle;
  children: React.ReactNode;
}

/** Pressable with the cel edge that visibly presses down when tapped. */
const CelPressable = ({
  className = "",
  style,
  disabled,
  children,
  ...rest
}: CelPressableProps) => (
  <Pressable
    {...rest}
    disabled={disabled}
    style={({ pressed }) => [
      style,
      pressed && !disabled ? styles.pressed : null,
    ]}
    className={`${CEL_EDGE} ${className}`}
  >
    {children}
  </Pressable>
);

const styles = StyleSheet.create({
  pressed: { borderBottomWidth: 2, transform: [{ translateY: 2 }] },
});

export default CelPressable;
