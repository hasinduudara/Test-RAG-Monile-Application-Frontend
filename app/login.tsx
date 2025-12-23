import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { supabase } from '../src/config/supabase';
import { useRouter } from 'expo-router';

export default function Login() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function signInWithEmail() {
        setLoading(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) Alert.alert("Error", error.message);
        setLoading(false);
    }

    return (
        <View className="flex-1 justify-center p-6 bg-white">
            <Text className="text-3xl font-bold mb-6 text-center text-blue-600">Welcome Back</Text>

            <TextInput
                className="border border-gray-300 rounded-lg p-3 mb-4"
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
            />
            <TextInput
                className="border border-gray-300 rounded-lg p-3 mb-6"
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <TouchableOpacity
                className="bg-blue-600 p-4 rounded-lg items-center"
                onPress={signInWithEmail}
                disabled={loading}
            >
                <Text className="text-white font-bold">{loading ? "Loading..." : "Login"}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace("/register")} className="mt-4">
                <Text className="text-center text-gray-500">Do not have an account? Sign up</Text>
            </TouchableOpacity>
        </View>
    );
}