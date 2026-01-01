import { StatusBar, Text, View, StyleSheet, TextInput, Pressable, Alert, ImageBackground } from 'react-native';
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useEffect, useState, useCallback, useMemo } from 'react';
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { FlashList } from '@shopify/flash-list';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams } from 'expo-router';

export default function Chat() {
    const parameters = useLocalSearchParams();

    const [fontsLoaded, fontsError] = useFonts({
        "Quicksand-Medium": require("../assets/fonts/Quicksand-Medium.ttf"),
        "HoneyScript-Light": require("../assets/fonts/HoneyScript-Light.ttf"),
        "SofadiOne-Regular": require("../assets/fonts/SofadiOne-Regular.ttf"),
    });

    const [chatArray, setChatArray] = useState([]);
    const [chatText, setChatText] = useState("");
    const [userId, setUserId] = useState("");

    const fetchChatArray = useCallback(async () => {
        try {
            let userJson = await AsyncStorage.getItem("user");
            let user = JSON.parse(userJson);
            setUserId(user.id);

            let response = await fetch(`http://192.168.1.117:8080/ChatNow/LoadChat?logged_user_id=${user.id}&other_user_id=${parameters.other_user_id}`);

            if (response.ok) {
                let chatData = await response.json();
                setChatArray(chatData);
            } else {
                throw new Error(`Fetch failed: ${response.status}`);
            }
        } catch (error) {
            console.error("Fetch error:", error);
            Alert.alert("Error", `Failed to fetch data from server: ${error.message}`);
        }
    }, [parameters.other_user_id]);

    useEffect(() => {
        // Initial chat load
        fetchChatArray();

        const interval = setInterval(fetchChatArray, 5000);
        return () => clearInterval(interval);
    }, [fetchChatArray]);

    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync();
        } else if (fontsError) {
            console.error("Error loading fonts", fontsError);
        }
    }, [fontsLoaded, fontsError]);

    const handleSendMessage = useCallback(async () => {
        if (chatText.trim().length === 0) {
            Alert.alert("Error", "Please enter a message");
            return;
        }

        try {
            let response = await fetch(`http://192.168.1.117:8080/ChatNow/SendChat?logged_user_id=${userId}&other_user_id=${parameters.other_user_id}&message=${encodeURIComponent(chatText)}`);
            
            if (response.ok) {
                let result = await response.json();
                if (result.success) {
                    console.log("Message sent");
                    setChatText(""); 
                    await fetchChatArray(); 
                }
            } else {
                throw new Error(`Send message failed: ${response.status}`);
            }
        } catch (error) {
            console.error("Send message error:", error);
            Alert.alert("Error", `Failed to send message: ${error.message}`);
        }
    }, [chatText, userId, parameters.other_user_id, fetchChatArray]);

    const avatarImageSource = useMemo(() => {
        return parameters.avatar_image_found === "true"
            ? { uri: `http://192.168.1.117:8080/ChatNow/Avatarimages/${parameters.other_user_mobile}.png` }
            : null;
    }, [parameters.avatar_image_found, parameters.other_user_mobile]);

    if (!fontsLoaded && !fontsError) {
        return null;
    }

    return (
        <ImageBackground
            source={parameters.userBackground
                ? { uri: `http://192.168.1.117:8080/ChatNow/BackgroundImages/${parameters.userMobile}.png` }
                : require('../assets/126397.jpg')
            }
            style={styles.container}
        >
            <StatusBar hidden={true} />
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    {avatarImageSource ? (
                        <Image source={avatarImageSource} style={styles.avatarImage} />
                    ) : (
                        <Text style={styles.avatarText}>{parameters.avatar_user_avatar_letters}</Text>
                    )}
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{parameters.other_user_name}</Text>
                    <Text style={styles.userStatus}>{parameters.other_user_status == 1 ? "Online" : "Offline"}</Text>
                </View>
            </View>
            <View style={styles.chatContainer}>
                <FlashList
                    data={chatArray}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem={({ item }) => (
                        <View style={[styles.messageContainer, { alignSelf: item.side === "right" ? "flex-end" : "flex-start" }]}>
                            <Text style={styles.messageText}>{item.message}</Text>
                            <View style={styles.messageInfo}>
                                <Text style={styles.dateTime}>{item.datetime}</Text>
                                {item.side === "right" && (
                                    <FontAwesome name="check" size={18} color={item.status === 1 ? "green" : "black"} />
                                )}
                            </View>
                        </View>
                    )}
                    estimatedItemSize={100} // Tune this for better performance based on average item height
                />
            </View>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.textInput}
                    placeholder="Type your message..."
                    value={chatText}
                    onChangeText={setChatText}
                    inputMode={"text"}
                />
                <Pressable style={styles.sendButton} onPress={handleSendMessage}>
                    <FontAwesome name="paper-plane" size={18} color="black" />
                </Pressable>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 10,
        alignItems: 'center',
        backgroundColor: 'black',
        borderBottomEndRadius: 20,
        borderBottomStartRadius: 20,
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 20,
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        fontSize: 50,
        fontFamily: 'HoneyScript-Light',
    },
    userInfo: {
        marginLeft: 10,
    },
    userName: {
        fontSize: 20,
        fontFamily: 'Quicksand-Medium',
        color: 'white',
    },
    userStatus: {
        fontSize: 15,
        fontFamily: 'Quicksand-Medium',
        color: 'white',
    },
    chatContainer: {
        flex: 1,
        marginVertical: 20,
    },
    messageContainer: {
        backgroundColor: 'white',
        borderRadius: 10,
        marginHorizontal: 20,
        marginVertical: 10,
        padding: 10,
        justifyContent: 'center',
    },
    messageText: {
        fontSize: 15,
        fontFamily: 'Quicksand-Medium',
        color: 'black',
    },
    messageInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    dateTime: {
        fontSize: 12,
        fontFamily: 'Quicksand-Medium',
        color: 'black',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    textInput: {
        flex: 1,
        height: 40,
        borderWidth: 1,
        borderColor: 'black',
        borderRadius: 8,
        padding: 10,
        backgroundColor: 'white',
        fontSize: 18,
        fontFamily: 'Quicksand-Medium',
    },
    sendButton: {
        backgroundColor: 'white',
        borderRadius: 8,
        width: 30,
        height: 30,
        marginLeft: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
