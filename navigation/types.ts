export type TabParamList = {
    Dashboard: undefined;
    Pflanzen: undefined;
    Grows: undefined;
    Kalender: undefined;
    Aufgaben: undefined;
    Einstellungen: undefined;
};

export type PlantsStackParamList = {
    PlantsList: undefined;
    PlantDetail: {
        plantId: string;
    };
    CreatePlant: undefined;
    EditPlant: {
        plantId: string;
    };
};

export type GrowStackParamList = {
    GrowsList: undefined;
    GrowDetail: {
        growId: string;
        plantName: string;
    };
    CreateGrow: {growGroupId?: string} | undefined;
    EditGrow: {
        growId:string;
        plantName: string;
    };

    CreateGrowGroup: undefined;
    EditGrowGroup: {growGroupId: string};
    GrowGroupDetail: {
        growGroupId: string;
    };
};

export type TaskStackParamList = {
    TasksList: undefined;
    TaskDetail: {
        taskId: string;
        relatedName: string;
    };
    CreateTask: undefined;
    EditTask: {
        taskId: string;
    };
}