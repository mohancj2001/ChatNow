import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


import Modal from 'react-native-modal';

SplashScreen.preventAutoHideAsync();
const logoPath = require('../assets/logo.png');

export default function SignIn() {
  const [isModalVisible, setModalVisible] = useState(false);
  const [getMobile, setMobile] = useState("");
  const [getPassword, setPassword] = useState("");
  const [getMessage, setMessage] = useState("");
  const [getMessageType, setMessageType] = useState("");

  const [loaded, error] = useFonts({
    "Quicksand-Medium": require("../assets/fonts/Quicksand-Medium.ttf"),
    "HoneyScript-Light": require("../assets/fonts/HoneyScript-Light.ttf"),
    "SofadiOne-Regular": require("../assets/fonts/SofadiOne-Regular.ttf"),
  });

  useEffect(
    () =>{
      async function checkUserInAsyncStorage() {
        try {
          let userJson = await AsyncStorage.getItem('user');
          if(userJson != null){
            router.replace('/Home');
          }
        } catch (error) {
          // console.log(e);
        }
      }
      checkUserInAsyncStorage();
        
      },[] 
  
  
    );

    useEffect(
      () => {
        async function checkUserInAsyncStorage() {
          try {
            let user = await AsyncStorage.getItem("user");
            if (user != null) {
              let response = await fetch("http://192.168.1.117:8080/ChatNow/StateChange?userId=" + user.id + "&status=1");
  
              if (response.ok) {
                let json =await response.json();
                // console.log(json)
                if (json.status) {
                  console.log("user Online")
                } else {
                  // console.log(json.message)
                }
              } else {
                Alert.alert("Error", "Error Occured")
              }
            }
          } catch (error) {
            console.log(error);
          }
        }
        checkUserInAsyncStorage();
   },[]
  );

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
      style={styles.container}
    >
      <ScrollView>
        <SafeAreaView style={styles.innerContainer}>
          <Image source={logoPath} style={styles.logo} contentFit="cover" />

          <Text style={styles.text1}>Login</Text>
          <Text style={styles.text2}>Hello! Welcome to ChatNow</Text>

          <Text style={styles.text3}>Mobile</Text>
          <TextInput style={styles.input1} maxLength={10} inputMode={"tel"} placeholder='07...' onChangeText={
            (text) => {
              setMobile(text);
            }
          }/>

          <Text style={styles.text3}>Password</Text>
          <TextInput style={styles.input1} secureTextEntry={true} inputMode={"text"} maxLength={20} placeholder='**********' onChangeText={
            (text) => {
              setPassword(text);
            }
          }/>

          <Pressable style={styles.button} onPress={
              async () => {

                if (!getMobile || !getPassword) {
                  setMessageType("Error");
                  setMessage("Please fill all fields");
                  toggleModal();
                  // Alert.alert('Error', 'Please fill all fields');
                  return;

                }

                try {
                  let response = await fetch("http://192.168.1.117:8080/ChatNow/SignIn", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      mobile: getMobile,
                      password: getPassword
                    }),
                  });
                
                  if (response.ok) {
                    let json = await response.json();
                    if (json.success) {
                      toggleModal();
                      let user = json.user;
                
                      if (user) {
                     
                        await AsyncStorage.setItem('user', JSON.stringify(user));
                        router.replace('/Home');
                        // Alert.alert('Error', 'User data is missing or invalid.');
                      }
                    } else {
                      setMessageType("Error");
                      setMessage(json.message);
                      // Alert.alert('Error', json.message);
                    }
                  } else {
                    setMessageType("Error");
                    setMessage("Request failed: " + response.status);
                    // Alert.alert('Error', 'Request failed: ' + response.status);
                  }
                } catch (error) {
                  setMessageType("Error");
                  setMessage("Network error: " + error.message);
                  // Alert.alert('Error', 'Network error: ' + error.message);
                }

              }}>
            <FontAwesome name="sign-in" size={24} color="black" />
            <Text style={styles.buttonText}>Sign In</Text>
          </Pressable>

          <Pressable style={styles.button1} onPress={() => router.push('/SignUp')}>
            <Text style={styles.buttonText}>New User? Register Here</Text>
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
  container: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 10,
    rowGap: 10,
    marginTop: 75,
  },
  logo: {
    width: 250,
    height: 200,
    marginBottom: 20,
    alignSelf: 'center',
  },
  text1: {
    fontFamily: 'Quicksand-Medium',
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  text2: {
    fontFamily: 'Quicksand-Medium',
    fontSize: 20,
    textAlign: 'center',
  },
  text3: {
    fontFamily: 'Quicksand-Medium',
    fontSize: 18,
    fontWeight: 'bold',
  },
  input1: {
    borderWidth: 1,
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
    gap: 5,
  },
  buttonText: {
    color: 'black',
    fontFamily: 'Quicksand-Medium',
    fontSize: 16,
  },
  button1: {
    borderRadius: 5,
    alignItems: 'center',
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
  modalErrorText: {
    color: 'red',
    fontSize: 20,
    marginBottom: 15,
  },
  modalSuccessText: {
    color: 'green',
    fontSize: 20,
    marginBottom: 15,
  },
});