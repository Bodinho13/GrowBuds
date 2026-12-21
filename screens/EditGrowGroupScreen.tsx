import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GrowStackParamList } from "../navigation/types";
import { useServices } from "../services/ServicesContext";
import { useEffect, useState } from "react";
import { LoadingView } from "../components/common";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { Colors, Radius, Spacing, Typography } from "../theme";

type Props = NativeStackScreenProps<GrowStackParamList, "EditGrowGroup">;

export default function EditGrowGroupScreen({route, navigation}: Props) {
    const {growGroupService} = useServices();
    const {growGroupId} = route.params;

    const [name, setName] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        async function loadGrowGroup() {
            try {
                const group = await growGroupService.getById(growGroupId);

                if(!group || group.isArchived) {
                    navigation.goBack();
                    return;
                }
                setName(group.name);
            }catch(error) {
                console.error("Fehler beim Laden der Grow-Gruppe:", error);
            } finally {
                setLoading(false);
            }
        }

        loadGrowGroup();
    }, [growGroupId, growGroupService, navigation]);

    async function handleUpdate() {
        const trimmedName = name.trim();

        if(!trimmedName || saving)
            return;
        setSaving(true);

        try {
            const result = await growGroupService.update(growGroupId, {name: trimmedName});
            if(!result) {
                console.error("Grow-Gruppe konnte nicht gefunden werden.");
                return;
            }

            navigation.goBack();
        } catch(error) {
            console.error("Fehler beim Bearbeiten der Grow-Gruppe:", error);
        } finally {
            setSaving(false);
        }
    }

    if(loading)
        return <LoadingView/>;

    return(
        <KeyboardAvoidingView
            style={styles.keyboardAvoidingView}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.label}>Gruppenname</Text>
                <TextInput
                    testID="grow-group-name-input"
                    value={name}
                    onChangeText={setName}
                    placeholder="Name der Gruppe"
                    style={styles.input}
                    maxLength={100}
                    returnKeyType="done"
                    onSubmitEditing={handleUpdate}
                />

                <Pressable
                    testID="edit-grow-group-button"
                    style={[
                        styles.button,
                        (!name.trim() || saving) && styles.buttonDisabled,
                    ]}
                    onPress={handleUpdate}
                    disabled={!name.trim() || saving}
                >
                    <Text style={styles.buttonText}>
                        {saving ? "Wird gespeichert..." : "Änderungen speichern"}
                    </Text>
                </Pressable>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    keyboardAvoidingView: {
        flex: 1,
    },
    container: {
        flexGrow: 1,
        padding: Spacing.md,
        paddingBottom: Spacing.xl,
        backgroundColor: Colors.background,
    },
    label: {
        fontSize: Typography.body,
        fontWeight: "bold",
        marginBottom: Spacing.xs,
        color: Colors.text,
    },
    input: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        fontSize: Typography.body,
        marginBottom: Spacing.md,
        color: Colors.text,
    },
    button: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: "center",
        marginTop: Spacing.lg,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: Colors.surface,
        fontSize: Typography.body,
        fontWeight: "bold",
    },
});