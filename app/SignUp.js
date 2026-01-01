import { StyleSheet, Text, View, TextInput, Pressable, Alert, Button, ScrollView } from 'react-native';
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

SplashScreen.preventAutoHideAsync();
const logoPath = require('../assets/logo2.png');

export default function SignUp() {
  const [isModalVisible, setModalVisible] = useState(false);
  const [getMobile, setMobile] = useState("");
  const [getFirstName, setFirstName] = useState("");
  const [getLastName, setLastName] = useState("");
  const [getPassword, setPassword] = useState("");
  const [getImage, setImage] = useState(null);
  const [getMessage, setMessage] = useState("");
  const [getMessageType, setMessageType] = useState("");

  const [loaded, error] = useFonts({
    "Quicksand-Medium": require("../assets/fonts/Quicksand-Medium.ttf"),
    "HoneyScript-Light": require("../assets/fonts/HoneyScript-Light.ttf"),
    "SofadiOne-Regular": require("../assets/fonts/SofadiOne-Regular.ttf"),
  });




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

          <Text style={styles.text1}>Sign Up</Text>
          <Text style={styles.text2}>Hello! Welcome to ChatNow</Text>
          <View style={styles.avatarcontainer}>
            <Pressable style={styles.avatar} onPress={async () => {
              let result = await ImagePicker.launchImageLibraryAsync({

              });
              if (!result.canceled) {
                setImage(result.assets[0].uri);
              }
            }}>
              <Image
                source={getImage ? { uri: getImage } : require('../assets/avatar.png')}
                style={styles.avatarimg}
                contentFit="cover"
              />

            </Pressable>
          </View>

          <Text style={styles.text3} >Mobile</Text>
          <TextInput style={styles.input1} maxLength={10} inputMode={"tel"} placeholder='+94' onChangeText={
            (text) => {
              setMobile(text);
            }
          } />

          <Text style={styles.text3}>First Name</Text>
          <TextInput style={styles.input1} inputMode={"text"} placeholder='John' onChangeText={(text) => setFirstName(text)} />

          <Text style={styles.text3}>Last Name</Text>
          <TextInput style={styles.input1} inputMode={"text"} placeholder='Doe' onChangeText={(text) => setLastName(text)} />

          <Text style={styles.text3}>Password</Text>
          <TextInput style={styles.input1} secureTextEntry={true} inputMode={"text"} maxLength={20} placeholder='**********' onChangeText={(text) => setPassword(text)} />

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
                  name: 'profile.png',  // Change extension if needed
                  type: 'image/png'    // Change the type according to the image format
                });
              }

              let response = await fetch("http://192.168.1.117:8080/ChatNow/SignUp", {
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
                }else{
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
              setMessage("Network error: " + error.message);
              // Alert.alert('Error', 'Network error: ' + error.message);
              toggleModal();
            }
          }}>
            <FontAwesome name="sign-in" size={24} color="black" />
            <Text style={styles.buttonText}>Sign Up</Text>
          </Pressable>
          <Pressable style={styles.button1} onPress={() => {
            router.replace('/');
          }}>
            <Text style={styles.buttonText}>Already have an Account?</Text>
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
    width: 108,
    height: 108,
    borderRadius: 50,
    borderWidth: 5,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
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
  buttonText: {
    color: 'black',
    fontFamily: 'Quicksand-Medium',
    fontSize: 16,
  },
  button1: {
    // backgroundColor: '#fff',

    borderRadius: 5,
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  avatarimg: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
});

