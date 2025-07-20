import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ScrollView, Platform, Alert } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome, Entypo } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

const ContactScreen = () => {
  const contactInfo = {
    email: 'ajivika@adityauniversity.in',
    phone: '+918263727157',
    address: 'Aditya University, ADB Road, Surampalem, East Godavari, Andhra Pradesh - 533437',
    website: 'https://www.adityauniversity.ac.in',
    socialMedia: {
      facebook: 'https://facebook.com/adityauniversity',
      twitter: 'https://twitter.com/adityauniv',
      instagram: 'https://instagram.com/adityauniversity',
      linkedin: 'https://linkedin.com/school/aditya-university'
    }
  };

  const handleEmailPress = async () => {
    try {
      await Linking.openURL(`mailto:${contactInfo.email}`);
    } catch (error) {
      await Clipboard.setStringAsync(contactInfo.email);
      Alert.alert(
        'Email Copied',
        `The email address ${contactInfo.email} has been copied to your clipboard.`,
        [{ text: 'OK' }]
      );
    }
  };

  const handlePhonePress = () => {
    let phoneNumber = contactInfo.phone;
    
    if (Platform.OS === 'android') {
      phoneNumber = `tel:${contactInfo.phone}`;
    } else {
      phoneNumber = `telprompt:${contactInfo.phone}`;
    }
    
    Linking.openURL(phoneNumber).catch(err => {
      Alert.alert('Error', 'Could not make the call');
    });
  };

  const handleAddressPress = async () => {
    const url = Platform.select({
      ios: `maps:0,0?q=${encodeURIComponent(contactInfo.address)}`,
      android: `geo:0,0?q=${encodeURIComponent(contactInfo.address)}`
    });

    try {
      await Linking.openURL(url);
    } catch (error) {
      await Clipboard.setStringAsync(contactInfo.address);
      Alert.alert(
        'Address Copied',
        'The address has been copied to your clipboard. You can paste it in your maps app.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleWebsitePress = () => {
    Linking.openURL(contactInfo.website).catch(err => {
      Alert.alert('Error', 'Could not open the website');
    });
  };

  const handleSocialMediaPress = (url) => {
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Could not open the social media link');
      }
    });
  };

  const openWhatsApp = () => {
    const url = `https://wa.me/${contactInfo.phone.replace('+', '')}`;
    Linking.openURL(url).catch(err => {
      Alert.alert('Error', 'WhatsApp is not installed on your device');
    });
  };


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Contact Information</Text>
      
      {/* Contact Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ajivika</Text>
        <Text style={styles.cardSubtitle}>Aditya University</Text>
        
        <TouchableOpacity style={styles.contactItem} onPress={handlePhonePress}>
          <View style={styles.iconContainer}>
            <Ionicons name="call" size={20} color="#fff" />
          </View>
          <View style={styles.contactTextContainer}>
            <Text style={styles.contactLabel}>Phone</Text>
            <Text style={styles.contactValue}>{contactInfo.phone}</Text>
          </View>
          <TouchableOpacity onPress={openWhatsApp} style={styles.whatsappButton}>
            <FontAwesome name="whatsapp" size={20} color="#25D366" />
          </TouchableOpacity>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleEmailPress}>
          <View style={styles.iconContainer}>
            <MaterialIcons name="email" size={20} color="#fff" />
          </View>
          <View style={styles.contactTextContainer}>
            <Text style={styles.contactLabel}>Email</Text>
            <Text style={styles.contactValue}>{contactInfo.email}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleAddressPress}>
          <View style={styles.iconContainer}>
            <Entypo name="location-pin" size={20} color="#fff" />
          </View>
          <View style={styles.contactTextContainer}>
            <Text style={styles.contactLabel}>Address</Text>
            <Text style={styles.contactValue} numberOfLines={2}>{contactInfo.address}</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactItem} onPress={handleWebsitePress}>
          <View style={styles.iconContainer}>
            <MaterialIcons name="public" size={20} color="#fff" />
          </View>
          <View style={styles.contactTextContainer}>
            <Text style={styles.contactLabel}>Website</Text>
            <Text style={styles.contactValue}>{contactInfo.website.replace('https://', '')}</Text>
          </View>
        </TouchableOpacity>
      </View>
      
      {/* Social Media Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Connect With Us</Text>
        <View style={styles.socialIconsContainer}>
          <TouchableOpacity 
            style={styles.socialIcon} 
            onPress={() => handleSocialMediaPress(contactInfo.socialMedia.facebook)}
          >
            <FontAwesome name="facebook-f" size={20} color="#3b5998" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.socialIcon} 
            onPress={() => handleSocialMediaPress(contactInfo.socialMedia.twitter)}
          >
            <FontAwesome name="twitter" size={20} color="#1DA1F2" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.socialIcon} 
            onPress={() => handleSocialMediaPress(contactInfo.socialMedia.instagram)}
          >
            <FontAwesome name="instagram" size={20} color="#E1306C" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.socialIcon} 
            onPress={() => handleSocialMediaPress(contactInfo.socialMedia.linkedin)}
          >
            <FontAwesome name="linkedin" size={20} color="#0077B5" />
          </TouchableOpacity>
        </View>
      </View>
      
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
    color: '#2c3e50',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 20,
    textAlign: 'center',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  iconContainer: {
    backgroundColor: '#007BFF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  contactTextContainer: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 3,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
  },
  whatsappButton: {
    padding: 8,
    marginLeft: 10,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  socialIconsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  socialIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ecf0f1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
});

export default ContactScreen;