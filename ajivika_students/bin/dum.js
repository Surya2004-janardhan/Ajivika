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
  Dimensions
} from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import CONFIG from '../config';


const JobDetails = ({ route, navigation }) => {
  const { jobId, userId } = route.params;
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  useEffect(() => {
    fetchJobDetails();
    checkRegistrationStatus();
  }, [jobId, userId]);

  const fetchJobDetails = async () => {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/jobs/${jobId}`);


      const user_response = await fetch(`${CONFIG.API_BASE_URL}/users?userId=${userId}`);
      const user_data = await user_response.json();
      if (!response.ok) throw new Error('Failed to fetch job details');
      const data = await response.json();
      setJob(data);
    } catch (error) {
      console.error('Error fetching job details:', error);
      Alert.alert('Error', 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };
  
  const checkRegistrationStatus = async () => {
    try {
      const response = await fetch(
        `${CONFIG.API_BASE_URL}/applications/check?roll_number=${userId}&job_id=${jobId}`
      );
      if (!response.ok) throw new Error('Failed to check registration status');
      const { registered } = await response.json();
      setIsRegistered(registered);
    } catch (error) {
      console.error('Error checking registration:', error);
    }
  };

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
          applied_date: new Date().toISOString()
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Job details not available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Main Card Container */}
        <View style={styles.card}>
          {/* Company Image */}
          <Image
            source={{ uri: job.company_logo || 'https://via.placeholder.com/400x200' }}
            style={styles.companyImage}
            resizeMode="cover"
          />
          
          {/* Card Content */}
          <View style={styles.cardContent}>
            {/* Company Info */}
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>{job.company_name}</Text>
              <View style={styles.locationContainer}>
                <Ionicons name="location-outline" size={16} color="#666" />
                <Text style={styles.location}>{job.location}</Text>
              </View>
            </View>
            
            {/* Job Title */}
            <Text style={styles.jobTitle}>{job.job_title}</Text>
            
            {/* Job Meta */}
            <View style={styles.metaContainer}>
              <View style={styles.metaItem}>
                <MaterialIcons name="work-outline" size={18} color="#555" />
                <Text style={styles.metaText}>{job.type}</Text>
              </View>
              <View style={styles.metaItem}>
                <MaterialIcons name="attach-money" size={18} color="#555" />
                <Text style={styles.metaText}>{job.salary}</Text>
              </View>
              <View style={styles.metaItem}>
                <FontAwesome name="calendar" size={16} color="#555" />
                <Text style={styles.metaText}>
                  Expires {new Date(job.expiry_date).toLocaleDateString()}
                </Text>
              </View>
            </View>
            
            {/* Divider */}
            <View style={styles.divider} />
            
            {/* Job Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job Description</Text>
              <Text style={styles.descriptionText}>{job.description}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Eligibility Criteria</Text>
                <Text style={styles.descriptionText}>
                    {job.eligibility || "No specific eligibility criteria mentioned"}
                </Text>
            </View>
            
            {/* Requirements */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Requirements</Text>
              <Text style={styles.descriptionText}>{job.requirements}</Text>
            </View>
            
            {/* Skills */}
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

      {/* Fixed Footer Button */}
      <View style={styles.footer}>
        {isRegistered ? (
          <View style={[styles.button, styles.registeredButton]}>
            <Text style={styles.buttonText}>Already Registered</Text>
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
    paddingBottom: 80, // Space for footer button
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
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default JobDetails;