import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import axios from 'axios';
import { supabase } from '../src/config/supabase';
import "../global.css";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function Home() {
    const [chatInput, setChatInput] = useState("");
    const [messages, setMessages] = useState<{role: 'user'|'ai', text: string}[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const pickAndUpload = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf" });
            if (result.canceled) return;

            setUploading(true);
            console.log('API_URL:', API_URL);
            console.log('Uploading file:', result.assets[0].name);

            const formData = new FormData();
            formData.append('file', {
                uri: result.assets[0].uri,
                name: result.assets[0].name,
                type: result.assets[0].mimeType,
            } as any);

            const response = await axios.post(`${API_URL}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                timeout: 30000, // 30 second timeout
            });

            console.log('Upload response:', response.data);
            Alert.alert("Success", "PDF memorized! 🧠");
        } catch (error: any) {
            console.error('Upload error:', error);
            console.error('Error details:', {
                message: error.message,
                code: error.code,
                config: error.config?.url
            });

            let errorMsg = "Upload failed. ";
            if (error.code === 'ECONNABORTED') {
                errorMsg += "Request timeout. Server may be slow.";
            } else if (error.message === 'Network Error') {
                errorMsg += `Cannot reach server at ${API_URL}. Make sure:\n1. Server is running\n2. Using IP: ${API_URL}\n3. Phone and PC on same WiFi`;
            } else {
                errorMsg += error.response?.data?.message || error.message;
            }

            Alert.alert("Error", errorMsg);
        } finally {
            setUploading(false);
        }
    };

    const handleChat = async () => {
        if (!chatInput.trim()) return;

        const userMsg = chatInput;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setChatInput("");
        setLoading(true);

        try {
            const res = await axios.post(`${API_URL}/chat`, { question: userMsg });
            setMessages(prev => [...prev, { role: 'ai', text: res.data.answer }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'ai', text: "Error: Could not reach brain." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-gray-50 pt-12">
            <View className="flex-row justify-between items-center px-6 mb-4 border-b border-gray-200 pb-2">
                <Text className="text-xl font-bold text-gray-800">AI Assistant 🤖</Text>
                <TouchableOpacity onPress={() => supabase.auth.signOut()} className="bg-red-100 px-3 py-1 rounded">
                    <Text className="text-red-600 font-bold">Log out</Text>
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-4 mb-2">
                {messages.length === 0 && (
                    <Text className="text-gray-400 text-center mt-20">Upload a PDF to start chatting!</Text>
                )}
                {messages.map((msg, index) => (
                    <View key={index} className={`mb-3 p-3 rounded-lg max-w-[85%] ${msg.role === 'user' ? 'bg-blue-600 self-end' : 'bg-white self-start border border-gray-200 shadow-sm'}`}>
                        <Text className={msg.role === 'user' ? 'text-white' : 'text-gray-800'}>{msg.text}</Text>
                    </View>
                ))}
                {loading && <ActivityIndicator color="#2563EB" className="mt-2" />}
            </ScrollView>

            <View className="p-4 bg-white border-t border-gray-200">
                <TouchableOpacity onPress={pickAndUpload} className="mb-3 bg-indigo-50 p-3 rounded-lg items-center border border-indigo-100">
                    <Text className="text-indigo-600 font-semibold">{uploading ? "Processing..." : "📄 Upload PDF Context"}</Text>
                </TouchableOpacity>

                <View className="flex-row gap-2">
                    <TextInput
                        className="flex-1 border border-gray-300 rounded-lg p-3 bg-gray-50"
                        placeholder="Ask a question..."
                        value={chatInput}
                        onChangeText={setChatInput}
                    />
                    <TouchableOpacity onPress={handleChat} className="bg-blue-600 justify-center px-5 rounded-lg">
                        <Text className="text-white font-bold">Ask</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}