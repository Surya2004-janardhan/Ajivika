import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Linking
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import CONFIG from '../config';
import companyImage from '../assets/company.jpeg';

const JobDetails = ({ route, navigation }) => {
  const { jobId, userId } = route.params;
  const [job, setJob] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobResponse, userResponse] = await Promise.all([
          fetch(`${CONFIG.API_BASE_URL}/jobs/${jobId}`),
          fetch(`${CONFIG.API_BASE_URL}/users?userId=${userId}`)
        ]);

        if (!jobResponse.ok) throw new Error('Failed to fetch job details');
        if (!userResponse.ok) throw new Error('Failed to fetch user details');

        const jobData = await jobResponse.json();
        const userData = await userResponse.json();

        setJob(jobData);
        setUserData(userData);
        
        // Check registration status
        const regResponse = await fetch(
          `${CONFIG.API_BASE_URL}/applications/check?roll_number=${userId}&job_id=${jobId}`
        );
        if (!regResponse.ok) throw new Error('Failed to check registration');
        const { registered } = await regResponse.json();
        setIsRegistered(registered);
      } catch (error) {
        console.error('Error fetching data:', error);
        Alert.alert('Error', 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [jobId, userId]);

  const handleRegister = async () => {
    setRegisterLoading(true);
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roll_number: userId,
          job_id: jobId,
          name: userData.name,
          mail: userData.mail,
          contact: userData.contact,
          backlogs: userData.backlogs,
          year_of_passedout: userData.year_of_passedout,
          group: userData.group,
          gender: userData.gender,
          campus: userData.campus
        }),
      });

      if (!response.ok) throw new Error('Registration failed');

      setIsRegistered(true);
      Alert.alert('Success', 'You have successfully registered for this job!');
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'Failed to register for this job');
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleExternalLink = () => {
    if (job.job_link) {
      Linking.openURL(job.job_link).catch(err => {
        console.error('Failed to open URL:', err);
        Alert.alert('Error', 'Failed to open the job link');
      });
    }
  };

  const handleMarkAsRegistered = async () => {
    setRegisterLoading(true);
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roll_number: userId,
          job_id: jobId,
          name: userData.name,
          mail: userData.mail,
          contact: userData.contact,
          backlogs: userData.backlogs,
          year_of_passedout: userData.year_of_passedout,
          group: userData.group,
          gender: userData.gender,
          campus: userData.campus
        }),
      });

      if (!response.ok) throw new Error('Marking as registered failed');

      setIsRegistered(true);
      Alert.alert('Success', 'You have marked yourself as registered for this job!');
    } catch (error) {
      console.error('Error marking as registered:', error);
      Alert.alert('Error', 'Failed to mark as registered for this job');
    } finally {
      setRegisterLoading(false);
    }
  };

  const renderCriteriaItems = (text) => {
    if (!text) return (
      <View style={styles.ovalItem}>
        <Text style={styles.ovalText}>No information provided</Text>
      </View>
    );
    
    return text.split(',').map((item, index) => (
      <View key={index} style={styles.ovalItem}>
        <Text style={styles.ovalText}>{item.trim()}</Text>
      </View>
    ));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (!job || !userData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Details not available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Image
            source={companyImage}
            style={styles.companyImage}
            resizeMode="cover"
            defaultSource={companyImage}
          />
          
          <View style={styles.cardContent}>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>{job.company_name}</Text>
              <View style={styles.locationContainer}>
                <Ionicons name="location-outline" size={16} color="#666" />
                <Text style={styles.location}>{job.location}</Text>
              </View>
            </View>
            
            <Text style={styles.jobTitle}>{job.job_title}</Text>
            
            <View style={styles.metaContainer}>
              <View style={styles.metaItem}>
                <MaterialIcons name="work-outline" size={18} color="#555" />
                <Text style={styles.metaText}>Type : {job.type}</Text>
              </View>
              <View style={styles.metaItem}>
                <MaterialIcons name="attach-money" size={18} color="#555" />
                <Text style={styles.metaText}>Package : {job.salary}</Text>
              </View>
              <View style={styles.metaItem}>
                <FontAwesome name="calendar" size={16} color="#555" />
                <Text style={styles.metaText}>
                  Expires {new Date(job.expiry_date).toLocaleDateString()}
                </Text>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            {job.job_link && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Application Link</Text>
                <TouchableOpacity onPress={handleExternalLink}>
                  <Text style={styles.linkText}>{job.job_link}</Text>
                </TouchableOpacity>
              </View>
            )}
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job Description</Text>
              <Text style={styles.descriptionText}>{job.description}</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Eligibility Criteria</Text>
              <View style={styles.ovalContainer}>
                {renderCriteriaItems(job.eligibility)}
              </View>
            </View>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Requirements</Text>
              <View style={styles.ovalContainer}>
                {renderCriteriaItems(job.requirements)}
              </View>
            </View>
            
            {job.skills_required && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Skills Required</Text>
                <View style={styles.skillsContainer}>
                  {job.skills_required.split(',').map((skill, index) => (
                    <View key={index} style={styles.skillTag}>
                      <Text style={styles.skillText}>{skill.trim()}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {isRegistered ? (
          <View style={[styles.button, styles.registeredButton]}>
            <Text style={styles.buttonText}>Already Registered</Text>
          </View>
        ) : job.job_link ? (
          <View style={styles.externalButtonsContainer}>
            <TouchableOpacity
              style={[styles.externalButton, styles.externalLinkButton]}
              onPress={handleExternalLink}
            >
              <Text style={styles.buttonText}>Apply Externally</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.externalButton, styles.markRegisteredButton]}
              onPress={handleMarkAsRegistered}
              disabled={registerLoading}
            >
              {registerLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Mark as Registered</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.button, styles.registerButton]}
            onPress={handleRegister}
            disabled={registerLoading}
          >
            {registerLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Register Now</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContainer: {
    paddingBottom: 80,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#F44336',
    fontSize: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  companyImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#eee', // Fallback background color
  },
  cardContent: {
    padding: 20,
  },
  companyInfo: {
    marginBottom: 16,
  },
  companyName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    marginLeft: 4,
    color: '#666',
    fontSize: 14,
  },
  jobTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  metaContainer: {
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaText: {
    marginLeft: 8,
    color: '#555',
    fontSize: 14,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  descriptionText: {
    color: '#555',
    lineHeight: 22,
    fontSize: 14,
    flex: 1,
  },
  linkText: {
    color: '#2196F3',
    textDecorationLine: 'underline',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  skillTag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    color: '#1976d2',
    fontSize: 12,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerButton: {
    backgroundColor: '#2196F3',
  },
  registeredButton: {
    backgroundColor: '#4CAF50',
  },
  externalLinkButton: {
    backgroundColor: '#FF9800',
  },
  markRegisteredButton: {
    backgroundColor: '#2196F3',
    marginLeft: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  externalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  externalButton: {
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  ovalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  ovalItem: {
    backgroundColor: '#f0f8ff',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 15,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#d0e3ff',
  },
  ovalText: {
    color: '#2a5885',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default JobDetails;