import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { supabase } from '../src/config/supabase';
import { useRouter } from 'expo-router';

export default function Register() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    async function signUpWithEmail() {
        setLoading(true);
        const { error } = await supabase.auth.signUp({ email, password });

        if (error) Alert.alert("Error", error.message);
        else {
            Alert.alert("Success", "Check your inbox for email verification!");
            router.back(); // Go back to login
        }
        setLoading(false);
    }

    return (
        <View className="flex-1 justify-center p-6 bg-white">
            <Text className="text-3xl font-bold mb-6 text-center text-green-600">Create Account</Text>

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
                className="bg-green-600 p-4 rounded-lg items-center"
                onPress={signUpWithEmail}
                disabled={loading}
            >
                <Text className="text-white font-bold">{loading ? "Creating..." : "Sign Up"}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => router.replace("/login")} className="mt-4">
                <Text className="text-center text-gray-500">Already have an account? Login</Text>
            </TouchableOpacity>
        </View>
    );
}