import { Slot, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { AuthProvider, useAuth } from "../src/context/AuthContext";
import { View, ActivityIndicator } from "react-native";
import "../global.css";

const MainLayout = () => {
    const { session, loading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        if (!session) {
            // If not logged in, allow login and register pages
            const isOnAuthPage = segments.some(s => s === 'login' || s === 'register');
            if (!isOnAuthPage) {
                router.replace("/login");
            }
        } else if (session) {
            // If logged in, go home
            // Check if we are currently on auth pages to avoid loop
            const isOnAuthPage = segments.some(s => s === 'login' || s === 'register');
            if (isOnAuthPage) {
                router.replace("/");
            }
        }
    }, [session, loading, segments, router]);

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    return <Slot />;
};

export default function RootLayout() {
    return (
        <AuthProvider>
            <MainLayout />
        </AuthProvider>
    );
}