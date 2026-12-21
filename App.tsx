import { GestureHandlerRootView } from "react-native-gesture-handler";
import AppNavigator from "./navigation/AppNavigator";
import { ServicesProvider } from "./services/ServicesContext";

export default function App() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ServicesProvider>
                <AppNavigator />
            </ServicesProvider>
        </GestureHandlerRootView>
    );
}
