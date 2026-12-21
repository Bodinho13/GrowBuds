import { useState } from "react";
import { StyleSheet, View, Text, Pressable, Modal} from "react-native";
import { Colors, Radius, Spacing, Typography } from "../../theme";

type SelectProps<T> = {
    label: string;
    value: T | undefined;
    options: T[];
    getLabel: (value: T) => string;
    onChange: (value: T) => void;
    placeholder?: string;
    allowEmpty?: boolean;
    emptyLabel?: string;
    onClear?: () => void;
};

export default function Select<T>({label, value, options, getLabel, onChange, placeholder = "Bitte auswählen", allowEmpty = false, emptyLabel = "Keine Auswahl", onClear}: SelectProps<T>) {
    const [visible, setVisible] = useState(false);

    return (
        <View>
            <Text style={styles.label}>{label}</Text>
            <Pressable
                style={styles.input}
                onPress={() => setVisible(true)}
            >
                <Text>{value === undefined ? placeholder : getLabel(value)}</Text>
            </Pressable>

            <Modal
                visible={visible}
                animationType="fade"
                onRequestClose={() => setVisible(false)}
            >
                <Pressable
                    style={styles.overlay}
                    onPress={() => setVisible(false)}
                >
                    <View style={styles.dropdown}>
                        {allowEmpty && (
                            <Pressable
                                style={styles.option}
                                onPress={() => {
                                    onClear?.();
                                    setVisible(false);
                                }}
                            >
                                <Text>{emptyLabel}</Text>
                            </Pressable>
                        )}
                        {options.map((option, index) => (
                            <Pressable
                                key={`${getLabel(option)}-${index}`}
                                style={styles.option}
                                onPress={() => {
                                    onChange(option);
                                    setVisible(false);
                                }}
                            >
                                <Text>{getLabel(option)}</Text>
                            </Pressable>
                        ))}
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        fontWeight: "bold",
        marginTop: Spacing.sm,
        marginBottom: Spacing.xs,
    },
    input: {
        borderWidth: 1,
        borderRadius: Radius.md,
        padding: Spacing.sm,
    },
    overlay: {
        flex: 1,
        justifyContent: "center",
        padding: Spacing.lg,
        backgroundColor: "rgba(0, 0, 0, 0.4)",
    },
    dropdown: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        padding: Spacing.sm,
        backgroundColor: "#fff",
        elevation: 5,
    },
    option: {
        padding: Spacing.md,
    },
});