import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { GrowStackParamList } from "../navigation/types";
import { useServices } from "../services/ServicesContext";
import { useGrows } from "../hooks/useGrows";
import { EmptyState, LoadingView, Section } from "../components/common";
import { useCallback, useEffect, useState } from "react";
import { GrowGroup } from "../types/GrowGroup";
import { ScrollView, View, Text, StyleSheet, Pressable } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Colors, Radius, Spacing, Typography } from "../theme";
import GrowCard from "../components/GrowCard";
import { createPlantNameLookup } from "../services/plants/plantLookup";

type Props = NativeStackScreenProps<GrowStackParamList, "GrowGroupDetail">;

export default function GrowGroupDetailScreen({route, navigation}: Props){
    const {growGroupService, growService, plantService} = useServices();
    const {grows, loading: growsLoading, refresh} = useGrows();

    const {growGroupId} = route.params;

    const [growGroup, setGrowGroup] = useState<GrowGroup | undefined>();
    const [groupLoading, setGroupLoading] = useState(true);
    const [showGrowSelection, setShowGrowSelection] = useState(false);
    const [selGrowIds, setSelGrowIds] = useState<string[]>([]);
    const [assigningGrows, setAssigningGrows] = useState(false);
    const [plantNames, setPlantNames] = useState<Record<string, string>>({});

    useEffect(() => {
        async function loadPlantNames() {
            const plants = await plantService.getAll();
            setPlantNames(createPlantNameLookup(plants));
        }

        loadPlantNames();
    }, [plantService]);

    const loadGrowGroup = useCallback(async () => {
        setGroupLoading(true);
        try {
            const result = await growGroupService.getById(growGroupId);
            setGrowGroup(result);
        } catch(error) {
            console.error("Error loading the group", error);
        } finally {
            setGroupLoading(false);
        }
    }, [growGroupId, growGroupService]);

    useFocusEffect(useCallback(() => {
        loadGrowGroup();
        refresh();
    }, [loadGrowGroup, refresh]));

    const groupGrows = grows.filter(
        (grow) => grow.growGroupId === growGroupId
    );

    const availableGrows = grows.filter((grow) => !grow.growGroupId && !grow.isArchived);

    const toggleGrowSelection = (growId: string) => {
        setSelGrowIds((current) =>
            current.includes(growId) ? current.filter((id) => id !== growId) : [...current, growId]
        );
    };

    const handleAddGrows = async () => {
        if(selGrowIds.length === 0 || assigningGrows)
            return;

        setAssigningGrows(true);

        try {
            const selectedGrows = availableGrows.filter((grow) => selGrowIds.includes(grow.id));
            await Promise.all(
                selectedGrows.map((grow) =>
                    growService.update(grow.id, {growGroupId})
                )
            );

            setSelGrowIds([]);
            setShowGrowSelection(false);

            await refresh();
        } catch(error) {
            console.error("Error assigning groes to group:", error);
        } finally {
            setAssigningGrows(false);
        }
    };

    const handleRemoveGrow = async (growId: string) => {
        try {
            await growService.update(growId, {
                growGroupId: undefined,
            });

            await refresh();
        } catch (error) {
            console.error("Error removing grow from group:", error);
        }
    };

    if(groupLoading || growsLoading)
        return <LoadingView/>;

    if(!growGroup)
        return <EmptyState message="Grow-Gruppe nicht gefunden."/>;

    return(
        <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.container}
        >
            <View style={styles.header}>
                <Text style={styles.title}>{growGroup.name}</Text>
                <Text style={styles.description}>
                    {groupGrows.length}{" "}
                    {groupGrows.length === 1 ? "Grow" : "Grows"}
                </Text>
            </View>

            <Pressable
                style={styles.editButton}
                onPress={() => navigation.navigate("EditGrowGroup", {growGroupId})}
            >
                <Text style={styles.editButtonText}>
                    Gruppe bearbeiten
                </Text>
            </Pressable>

            <Pressable
                style={styles.addButton}
                onPress={() => navigation.navigate("CreateGrow", {growGroupId})}
            >
                <Text style={styles.addButtonText}>+ Grow hinzufügen</Text>
            </Pressable>

            <Pressable
                style={styles.secondaryButton}
                onPress={() => {
                    setShowGrowSelection((current) => !current);
                    setSelGrowIds([]);
                }}
            >
                <Text style={styles.secondaryButtonText}>
                    {showGrowSelection ? "Auswahl schließen" : "Bestehende Grows hinzufügen"}
                </Text>
            </Pressable>

            {showGrowSelection && (
                <Section title="Grows ohne Gruppe">
                    {availableGrows.length === 0 ? (
                        <Text style={styles.emptyText}>Es sind keine Grows ohne Gruppe vorhanden.</Text>
                    ) : (
                        availableGrows.map((grow) => {
                            const isSelected = selGrowIds.includes(grow.id);

                            return(
                                <Pressable
                                    key={grow.id}
                                    style={styles.selectionRow}
                                    onPress={() => toggleGrowSelection(grow.id)}
                                >
                                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                                        {isSelected && (
                                            <Text style={styles.checkmark}>✓</Text>
                                        )}
                                    </View>
                                    <View style={styles.growInfo}>
                                        <Text style={styles.growName}>{grow.name}</Text>
                                        <Text>{plantNames[grow.plantId] ?? "Unbekannte Pflanze"}</Text>
                                    </View>
                                </Pressable>
                            );
                        })
                    )}

                    {availableGrows.length > 0 && (
                        <Pressable
                            style={[
                                styles.confirmButton,
                                (selGrowIds.length === 0 || assigningGrows) && styles.disabledButton,
                            ]}
                            disabled={selGrowIds.length === 0 || assigningGrows}
                            onPress={handleAddGrows}
                        >
                            <Text style={styles.addButtonText}>
                                {assigningGrows ? "Wird hinzugefügt..."
                                : `Ausgewählte Grows hinzufügen (${selGrowIds.length})`}
                            </Text>
                        </Pressable>
                    )}
                </Section>
            )}

            <Section title="Zugehörige Grows">
                {groupGrows.length === 0 ? (
                    <Text style={styles.emptyText}>
                        Dieser Gruppe sind noch keine Grows zugeordnet.
                    </Text>
                ) : (
                    groupGrows.map((grow) => (
                        <GrowCard
                            key={grow.id}
                            grow={grow}
                            plantName={plantNames[grow.plantId] ?? "Unbekannte Pflanze"}              
                            onPress={() => {
                                navigation.navigate("GrowDetail", {
                                    growId: grow.id,
                                    plantName: plantNames[grow.plantId] ?? "Unbekannte Pflanze",
                                })
                            }}
                            onRemove={() => handleRemoveGrow(grow.id)}
                        />
                    ))
                )}
            </Section>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    container: {
        flexGrow: 1,
        padding: Spacing.md,
    },
    header: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
        gap: Spacing.xs,
    },
    title: {
        fontSize: Typography.title,
        fontWeight: "bold",
        color: Colors.text,
    },
    description: {
        fontSize: Typography.body,
        color: Colors.textSecondary,
    },
    emptyText: {
        fontSize: Typography.body,
        color: Colors.textSecondary,
    },
    editButton: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: "center",
        marginTop: Spacing.sm,
        marginBottom: Spacing.md,
    },
    editButtonText: {
        color: Colors.primary,
        fontSize: Typography.body,
        fontWeight: "bold",
    },
    addButton: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: "center",
        marginBottom: Spacing.md,
    },
    addButtonText: {
        color: Colors.surface,
        fontSize: Typography.body,
        fontWeight: "bold",
    },
    secondaryButton: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: "center",
        marginBottom: Spacing.lg,
    },
    secondaryButtonText: {
        color: Colors.primary,
        fontSize: Typography.body,
        fontWeight: "bold",
    },
    selectionContainer: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.md,
        padding: Spacing.md,
        marginBottom: Spacing.lg,
        gap: Spacing.md,
    },
    selectionTitle: {
        fontSize: Typography.body,
        fontWeight: "bold",
        color: Colors.text,
    },
    selectionRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: Spacing.sm,
        gap: Spacing.md,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderWidth: 1,
        borderColor: Colors.textSecondary,
        borderRadius: Radius.sm,
        alignItems: "center",
        justifyContent: "center",
    },
    checkboxSelected: {
        backgroundColor: Colors.primary,
        borderRadius: Colors.primary,
    },
    checkmark: {
        color: Colors.surface,
        fontWeight: "bold",
    },
    growInfo: {
        flex: 1,
        gap: Spacing.xs,
    },
    growName: {
        fontSize: Typography.body,
        color: Colors.text,
        fontWeight: "bold",
    },
    growPlantName: {
        fontSize: Typography.caption,
        color: Colors.textSecondary,
    },
    confirmButton: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: Radius.md,
        alignItems: "center",
    },
    disabledButton: {
        opacity: 0.5,
    },
});