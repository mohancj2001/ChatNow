import { registerRootComponent } from 'expo';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View, ImageBackground, Alert, Pressable } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function Home() {

    const [getChatArray, setChatArray] = useState([]);
    const [getUserMobile, setUserMobile] = useState(null);
    const [getUserBackground, setUserBackground] = useState(false);
    const [getUserAvatar, setUserAvatar] = useState(false);
    const [getUserName, setUserName] = useState("");
    const [getUserNameLetters, setUserNameLetters] = useState("");
    const [getUserRegDate, setUserRegDate] = useState(null);


    const [loaded, error] = useFonts({
        "Quicksand-Medium": require("../assets/fonts/Quicksand-Medium.ttf"),
        "HoneyScript-Light": require("../assets/fonts/HoneyScript-Light.ttf"),
        "SofadiOne-Regular": require("../assets/fonts/SofadiOne-Regular.ttf"),
    });

    useEffect(() => {
        async function loadAllUsers() {
            try {
                let userJson = await AsyncStorage.getItem("user");
                let user = JSON.parse(userJson);


                let response = await fetch("http://192.168.1.117:8080/ChatNow/LoadHome?id=" + user.id);
                let json;
                if (response.ok) {
                    json = await response.json();
                    // console.log("Response received:", json);
                    let chartArray = json.jsonArray;
                    setChatArray(chartArray);
                    // console.log("Response received:", chartArray);
                    setUserMobile(json.user_mobile);
                    setUserBackground(json.background_image_found);
                    setUserName(json.user_name);
                    setUserRegDate(json.user_reg_date);
                    setUserAvatar(json.user_avatar_image_found);
                    setUserNameLetters(json.user_avatar_letters);
                    // console.log(json.user_mobile);
                    // console.log(typeof(json.user_mobile));


                } else {
                    console.error("Fetch failed: ", response.status);
                    Alert.alert("Error", "Failed to fetch data from server: " + response.status);
                }
            } catch (error) {
                console.error("Error occurred: ", error);
                Alert.alert("Error", "Something went wrong: " + error.message);
            }
        }
        loadAllUsers();
    }, []);

    useEffect(() => {
        if (loaded || error) {
            SplashScreen.hideAsync();
        }
    }, [loaded, error]);

    if (!loaded && !error) {
        return null;
    }

    
    return (
        <ImageBackground
            source={
                getUserBackground
                    ? { uri: "http://192.168.1.117:8080/ChatNow/BackgroundImages/" + getUserMobile + ".png" }
                    : require('../assets/126397.jpg')
            }
            style={styles.view1}
        >
            {/* // <LinearGradient colors={['#6439FF', '#4F75FF', '#00CCDD', '#7CF5FF']}
        //     style={styles.view1}> */}

            <View style={styles.view2}>
                <View style={styles.view3}>
                    {
                        getUserAvatar ? <Image source={"http://192.168.1.117:8080/ChatNow/Avatarimages/" + getUserMobile + ".png"}
                            style={styles.view3} contentFit='contain' /> :
                            <Text style={styles.text10}>{getUserNameLetters}</Text>
                    }
                </View>
                <View style={styles.view4}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={styles.text0}>{getUserName}</Text>
                        <Pressable onPress={() => router.push('/Profile')} style={{ marginLeft: 10 }}>
                            <FontAwesome name="gear" size={20} style={{ alignSelf: "flex-end", marginTop: 8, marginRight: 10 }} color="#E0E0E0" />
                        </Pressable>
                    </View>

                    <Text style={styles.text2}>{getUserMobile}</Text>
                    <Text style={styles.text3}> Since: {getUserRegDate} </Text>
                </View>

            </View>
            <FlashList
                data={getChatArray}
                renderItem={({ item }) => (
                    <Pressable onPress={() => {
                        // Alert.alert(item.other_user_name);
                        router.push('/Chat?other_user_id=' + item.other_user_id+"&other_user_name="+item.other_user_name+"&other_user_mobile="+item.other_user_mobile+"&other_user_status="+item.other_user_status+"&avatar_image_found="+item.avatar_image_found+"&avatar_user_avatar_letters="+item.avatar_user_avatar_letters);
                    }}>
                        {/* <ScrollView style={styles.ScrollView}> */}
                        <View style={styles.view5}>
                            <View style={styles.view6}>
                                {
                                    item.avatar_image_found ? <Image source={"http://192.168.1.117:8080/ChatNow/Avatarimages/" + item.other_user_mobile + ".png"}
                                        style={styles.avatarimg} contentFit='contain' /> :
                                        <Text style={styles.text11}>{item.avatar_user_avatar_letters}</Text>
                                }
                            </View>
                            <View style={styles.view4}>
                                <Text style={styles.text1}>{item.other_user_name} </Text>
                                <Text style={styles.text4} numberOfLines={1}>{item.message}</Text>

                                <View style={styles.view7}>

                                    <Text style={styles.text5}>{item.dateTime}</Text>
                                    {/* <FontAwesome name="check" size={20} color="#E0E0E0" /> */}
                                    <FontAwesome6 name={"check-double"} color={item.other_user_status == 1 ? "#73EC8B" : "white"} size={20} />
                                </View>

                            </View>
                        </View>

                        {/* </ScrollView> */}
                    </Pressable>
                )}
                estimatedItemSize={200}
            />
            {/* // </LinearGradient> */}

        </ImageBackground>
    );
}

// registerRootComponent(Home);

const styles = StyleSheet.create({

    view1: {
        flex: 1,
        paddingVertical: 50,
        paddingHorizontal: 25,
        // backgroundImage: 'url("./assets/429435.jpg")',
    },
    view2: {
        flexDirection: 'row',
        columnGap: 20,
        alignItems: 'center',

        borderWidth: 1,
        borderRadius: 20,
        borderColor: '#E0E0E0',
    },
    view3: {
        width: 80,
        height: 80,
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderBottomLeftRadius: 20,

    },
    view4: {
        flex: 1
    },
    view5: {
        flexDirection: 'row',
        padding: 5,
        marginVertical: 5,
        columnGap: 20,
        borderWidth: 1,
        borderTopEndRadius: 20,
        borderBottomEndRadius: 20,
        borderTopWidth: 0,
        borderLeftWidth: 0,
        borderRightWidth: 0,
    },
    view6: {
        width: 80,
        height: 80,
        backgroundColor: 'blue',
        borderRadius: 40,
        borderWidth: 5,
        borderColor: '#E0E0E0',
        // borderStyle: 'dotted'
    },
    view7: {
        flexDirection: 'row',
        columnGap: 10,
        alignSelf: "flex-end",
        alignItems: "center",
    },
    text0: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 22,
        fontWeight: 'bold',
        color: '#F5F5F5',
    },
    text1: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 22,
        fontWeight: 'bold',
        color: '#F5F5F5',
    },
    text11: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 50,
        fontWeight: 'bold',
        color: '#F5F5F5',
        alignSelf: 'center'
    },
    text10: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 60,
        fontWeight: 'bold',
        color: 'black',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
    },
    text2: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 16,
        color: '#F5F5F5',
    },
    text3: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 14,
        alignSelf: "flex-end",
        color: '#F5F5F5',
        marginRight: 10,

    },
    text4: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 16,
        overflow: 'hidden',
        height: 18,
        color: '#F5F5F5',
        marginBottom: 1,
    },
    text5: {
        fontFamily: 'Quicksand-Medium',
        fontSize: 14,
        color: '#F5F5F5',
    },
    ScrollView: {
        marginTop: 20,
    },
    avatarimg: {
        width: 70,
        height: 70,
        borderRadius: 40,
    },
})