import { StyleSheet, Text, View, TextInput, Pressable, Alert, Button, ScrollView, AppState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import Modal from 'react-native-modal';
import AsyncStorage from '@react-native-async-storage/async-storage';

SplashScreen.preventAutoHideAsync();
const logoPath = require('../assets/logo2.png');

export default function profile() {
    const [isModalVisible, setModalVisible] = useState(false);
    const [getMobile, setMobile] = useState("");
    const [getFirstName, setFirstName] = useState("");
    const [getLastName, setLastName] = useState("");
    const [getPassword, setPassword] = useState("");
    const [getImage, setImage] = useState(null);
    const [getBgImage, setBgImage] = useState(null);
    const [getisBackgroundImage, setisBackgroundImage] = useState(null);
    const [getMessage, setMessage] = useState("");
    const [getMessageType, setMessageType] = useState("");
    const [appState, setAppState] = useState(AppState.currentState);

    const [loaded, error] = useFonts({
        "Quicksand-Medium": require("../assets/fonts/Quicksand-Medium.ttf"),
        "HoneyScript-Light": require("../assets/fonts/HoneyScript-Light.ttf"),
        "SofadiOne-Regular": require("../assets/fonts/SofadiOne-Regular.ttf"),
    });

    useEffect(() => {
        async function loadUserProfile() {
            try {
                let userJson = await AsyncStorage.getItem("user");
                let user = JSON.parse(userJson);

                let response = await fetch("http://192.168.1.117:8080/ChatNow/LoadProfile?id=" + user.id);
                let json;
                if (response.ok) {
                    json = await response.json();
                    // console.log("Response received:", json);
                    // console.log(json);
                    if (json.success) {

                        setMobile(json.user_mobile);
                        setFirstName(json.user_first_name);
                        setLastName(json.user_last_name);
                        setPassword(json.user_password);
                        // setImage(json.user_avatar_image);
                        setisBackgroundImage(json.user_avatar_image_found);

                    }
                }

            } catch (e) {
                console.log(e);
            }
        }
        loadUserProfile();
    }, [setMobile, setFirstName, setLastName, setPassword, setImage, setisBackgroundImage]);



    useEffect(() => {
        if (loaded || error) {
            SplashScreen.hideAsync();
        }
    }, [loaded, error]);

    if (!loaded && !error) {
        return null;
    }

    const toggleModal = () => {
        setModalVisible(!isModalVisible);
    };

    return (
        <LinearGradient
            colors={['#6439FF', '#4F75FF', '#00CCDD', '#7CF5FF']}
            style={styles.container}>

            <ScrollView >
                <SafeAreaView style={styles.innerContainer}>
                    {/* <Image source={logoPath} style={styles.logo} contentFit="cover" /> */}

                    <Text style={styles.text1}>Profile</Text>
                    <Text style={styles.text2}>Hi, {getFirstName + " " + getLastName}</Text>
                    <View style={styles.avatarcontainer}>
                        <Pressable
                            style={styles.avatar}
                            onPress={async () => {
                                try {
                                    let result = await ImagePicker.launchImageLibraryAsync({
                                        mediaTypes: ImagePicker.MediaTypeOptions.Images,
                                       
                                        quality: 1,
                                    });

                                    if (!result.canceled) {
                                
                                        setImage(result.assets[0].uri);
                                        setisBackgroundImage(false);
                                    }
                                } catch (error) {
                                    console.log('Error picking image:', error);
                                }
                            }}
                        >
                            <Image
                                source={
                                    getisBackgroundImage
                                        ? { uri: `http://192.168.1.117:8080/ChatNow/Avatarimages/${getMobile}.png` }
                                        : { uri: getImage }
                                }
                                style={styles.avatarimg}
                                contentFit="cover" 
                            />
                        </Pressable>
                    </View>

                    <Text style={styles.text3} >Mobile</Text>
                    <TextInput style={styles.input1} readOnly={true} maxLength={10} value={getMobile} inputMode={"tel"} placeholder='+94' onChangeText={
                        (text) => {
                            setMobile(text);
                        }
                    } />

                    <Text style={styles.text3}>First Name</Text>
                    <TextInput style={styles.input1} inputMode={"text"} placeholder='John' value={getFirstName} onChangeText={(text) => setFirstName(text)} />

                    <Text style={styles.text3}>Last Name</Text>
                    <TextInput style={styles.input1} inputMode={"text"} placeholder='Doe' value={getLastName} onChangeText={(text) => setLastName(text)} />

                    <Text style={styles.text3}>Password</Text>
                    <TextInput style={styles.input1} secureTextEntry={true} value={getPassword} inputMode={"text"} maxLength={20} placeholder='**********' onChangeText={(text) => setPassword(text)} />


                    <View style={styles.backgroundImage}>
                        <Pressable style={styles.buttonf} onPress={async () => {
                            let result = await ImagePicker.launchImageLibraryAsync({
                                mediaTypes: ImagePicker.MediaTypeOptions.Images, 
                                allowsEditing: true,
                                aspect: [9, 16],
                                quality: 1,
                            });

                            if (!result.canceled) {
                                const imageUri = result.assets[0].uri;
                                setBgImage(imageUri);
                                // console.log(imageUri);
                            }
                        }}>
                            <FontAwesome6 name="pen-to-square" size={24} color="black" />
                        </Pressable>

                        <Pressable style={styles.buttont} onPress={async () => {

                            let userJson = await AsyncStorage.getItem("user");
                            let user = JSON.parse(userJson);

                            if (!getBgImage) {
                                setMessage("Please select a background image");
                                setMessageType("Warning");
                                toggleModal();
                                return;
                            }
                            // console.log(getBgImage);
                            try {
                                let formData = new FormData();
                                formData.append('mobile', user.mobile);
                                formData.append('bgImage', {
                                    uri: getBgImage,
                                    name: 'backgroundImage.png',
                                    type: 'image/png',
                                });

                                let response = await fetch("http://192.168.1.117:8080/ChatNow/UpdateBackgroundImage", {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "multipart/form-data",
                                    },
                                    body: formData,
                                });

                                if (response.ok) {
                                    let json = await response.json();
                                    if (json.success) {
                                        setMessageType("Success");
                                        setMessage(json.message);
                                        toggleModal();
                                        Alert.alert("Success", "Background image updated successfully");
                                        // router.replace('/');
                                    } else {
                                        setMessage(json.message);
                                        toggleModal();
                                    }
                                } else {
                                    setMessage("Request failed: " + response.status);
                                    toggleModal();
                                }
                            } catch (error) {
                                setMessage("Network error: " + error.message);
                                toggleModal();
                            }
                        }}>
                            <Text style={styles.buttonText}>Update Background Image</Text>
                        </Pressable>
                    </View>


                    <Pressable style={styles.button} onPress={async () => {
                        try {
                            let formData = new FormData();
                            formData.append('mobile', getMobile);
                            formData.append('firstName', getFirstName);
                            formData.append('lastName', getLastName);
                            formData.append('password', getPassword);

                            if (getImage) {
                                formData.append('image', {
                                    uri: getImage,
                                    name: 'profile.png', 
                                    type: 'image/png'    
                                });
                            }

                            let response = await fetch("http://192.168.1.117:8080/ChatNow/UpdateProfile", {
                                method: "POST",
                                headers: {
                                    "Content-Type": "multipart/form-data",
                                },
                                body: formData,
                            });

                            if (response.ok) {
                                let json = await response.json();
                                // console.log(json);

                                if (json.success) {
                                    setMessage("");
                                    setMessageType("Success");
                                    setMessage(json.message);
                                    toggleModal();
                                    router.replace('/');
                                } else {
                                    setMessage("");
                                    setMessage(json.message);
                                    toggleModal();
                                    // Alert.alert('Error', json.message);
                                }
                            } else {
                                // Alert.alert('Error', 'Request failed: ' + response.status);
                                setMessage("");
                                setMessage("Request failed: " + response.status);
                                // Alert.alert('Error', 'Request failed: ' + response.status);
                                toggleModal();
                            }
                        } catch (error) {
                            setMessage("");
                            setMessage("Network error: " + error);
                            // Alert.alert('Error', 'Network error: ' + error.message);
                            toggleModal();
                        }
                    }}>
                        <FontAwesome name="upload" size={24} color="black" />
                        <Text style={styles.buttonText}>Update User Profile</Text>
                    </Pressable>


                    <Pressable style={styles.button1} onPress={async () => {
                        try {
                            let userJson = await AsyncStorage.getItem("user");
                            let user = JSON.parse(userJson);
                            // console.log(user);
                            // console.log(typeof (user));
                            let response = await fetch("http://192.168.1.117:8080/ChatNow/StateChange?userId=" + user.id + "&status=2");

                            if (response.ok) {
                                let json = await response.json();
                                // console.log(json);
                                if (json.success) {
                                    if (user != null) {
                                        await AsyncStorage.clear();
                                    }
                                    Alert.alert("Info", "Successfully Logged Out");
                                    router.replace("/");
                                }
                            }


                        } catch (error) {
                            Alert.alert("Error", error.message);
                        }
                    }}	>
                        <FontAwesome name="sign-out" size={24} color="white" />
                        <Text style={styles.buttonText1}>Logout</Text>
                    </Pressable>

                    {/* Modal for custom alert */}
                    <Modal isVisible={isModalVisible}>
                        <View style={styles.modalContent}>
                            <Text style={getMessageType == "Error" ? styles.modalErrorText : styles.modalSuccessText}>{getMessageType}</Text>
                            <Text style={styles.modalText}>{getMessage}</Text>
                            <Pressable style={styles.modalButton} onPress={toggleModal}>
                                <Text style={styles.modalButtonText}><FontAwesome6 name="x" size={24} color="black" /></Text>
                            </Pressable>
                        </View>
                    </Modal>
                </SafeAreaView>
            </ScrollView>

        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    backgroundImage: {
        flexDirection: 'row',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    modalContent: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
    },
    modalText: {
        fontSize: 20,
        marginBottom: 15,
    },
    modalButton: {
        backgroundColor: '#7CF5FF',
        padding: 10,
        borderRadius: 5,
    },
    modalButtonText: {
        color: 'black',
        fontSize: 16,
    },
    container: {
        flex: 1,
        alignContent: 'center',
    },
    scrollView: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    innerContainer: {
        flex: 1,
        paddingVertical: 20,
        // backgroundColor: 'white',
        justifyContent: 'center',
        paddingHorizontal: 10,
        rowGap: 8,
    },
    avatarcontainer: {
        width: 107,
        height: 107,
        borderRadius: 50,
        borderWidth: 5,
        borderColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
    },
    avatar: {
        width: 120,
        height: 120,
        borderWidth: 1,
        borderColor: '#ccc',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        borderTopLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    avatarimg: {
        width: 120,
        height: 120,
        borderTopLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    logo: {
        width: 150,
        height: 150,
        alignSelf: 'center',
    },
    text1: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 25,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#F6F5F2',
    },
    text2: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 20,
        textAlign: 'center',
        color: '#F6F5F2',
    },
    text3: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 18,
        fontWeight: 'bold',

    },
    input1: {
        borderWidth: 1,
        // borderColor: '#ccc',
        borderColor: '#697565',
        borderRadius: 5,
        padding: 10,
        marginBottom: 10,
        fontSize: 16,
        fontFamily: 'Quicksand-Medium',
    },
    button: {
        backgroundColor: '#7CF5FF',
        padding: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#697565',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 5
    },
    buttonf: {
        backgroundColor: '#7CF5FF',
        padding: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#697565',
        justifyContent: 'center',
        alignItems: 'space-between',
        flexDirection: 'row',
        marginLeft: 10,

        gap: 5
    },
    buttont: {
        backgroundColor: '#7CF5FF',
        padding: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#697565',
        justifyContent: 'center',
        alignItems: 'space-between',
        flexDirection: 'row',
        gap: 5
    },
    buttonText: {
        color: 'black',
        fontFamily: 'Quicksand-Medium',
        fontSize: 16,
    },
    buttonText1: {
        color: 'white',
        fontFamily: 'Quicksand-Medium',
        fontSize: 16,
    },
    button1: {
        backgroundColor: '#FE0000',
        padding: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#697565',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 5
    },


});

