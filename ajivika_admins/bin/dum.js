import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  ScrollView,
  Dimensions,
  Modal,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons, MaterialIcons, FontAwesome, Entypo } from "@expo/vector-icons";
import CONFIG from '../config';
import moment from 'moment';
import DatePicker from 'react-native-date-picker';

const { width } = Dimensions.get('window');

const HomeScreen = ({ route }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("jobs");
  const [addJobModalVisible, setAddJobModalVisible] = useState(false);
  const [isOffCampus, setIsOffCampus] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());

  const [formData, setFormData] = useState({
    job_title: "",
    company_name: "",
    company_logo: "",
    location: "",
    salary: "",
    type: "Full-time",
    description: "",
    requirements: "",
    skills_required: "",
    expiry_date: new Date(),
    eligibility: "",
    job_type: "On-campus",
    job_link: "",
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/jobs`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch jobs');
      }

      const data = await response.json();
      setJobs(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      setError("Failed to fetch jobs");
      setLoading(false);
    }
  };

  const getDaysRemaining = (expiryDate) => {
    const today = moment();
    const expiry = moment(expiryDate);
    const daysRemaining = expiry.diff(today, 'days');
    
    if (daysRemaining === 0) {
      return "Registration closes today";
    } else if (daysRemaining === 1) {
      return "Registration closes in 1 day";
    } else if (daysRemaining > 1) {
      return `Registration closes in ${daysRemaining} days`;
    } else {
      return "Registration closed";
    }
  };

  const handleAddJob = () => {
    setFormData({
      job_title: "",
      company_name: "",
      company_logo: "",
      location: "",
      salary: "",
      type: "Full-time",
      description: "",
      requirements: "",
      skills_required: "",
      expiry_date: new Date(),
      eligibility: "",
      job_type: "On-campus",
      job_link: "",
    });
    setIsOffCampus(false);
    setAddJobModalVisible(true);
  };

  const handleSubmitJob = async () => {
    try {
      if (!formData.job_title || !formData.company_name || !formData.location || 
          !formData.description || !formData.requirements) {
        Alert.alert("Error", "Please fill all required fields");
        return;
      }

      const jobData = {
        ...formData,
        job_type: isOffCampus ? "Off-campus" : "On-campus",
        expiry_date: moment(formData.expiry_date).format('YYYY-MM-DD'),
        is_active: true,
      };

      const response = await fetch(`${CONFIG.API_BASE_URL}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData)
      });

      if (!response.ok) {
        throw new Error('Failed to add job');
      }

      const result = await response.json();
      Alert.alert("Success", "Job added successfully");
      setAddJobModalVisible(false);
      fetchJobs();
    } catch (error) {
      console.error("Error adding job:", error);
      Alert.alert("Error", "Failed to add job");
    }
  };

  const toggleJobStatus = async (jobId, currentStatus) => {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/jobs/${jobId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          is_active: !currentStatus
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update job status');
      }

      fetchJobs();
    } catch (error) {
      console.error("Error updating job status:", error);
      Alert.alert("Error", "Failed to update job status");
    }
  };

  const deleteJob = async (jobId) => {
    Alert.alert(
      "Delete Job",
      "Are you sure you want to delete this job posting?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        { 
          text: "Delete", 
          onPress: async () => {
            try {
              const response = await fetch(`${CONFIG.API_BASE_URL}/jobs/${jobId}`, {
                method: 'DELETE',
                headers: {
                  'Content-Type': 'application/json',
                }
              });

              if (!response.ok) {
                throw new Error('Failed to delete job');
              }

              fetchJobs();
            } catch (error) {
              console.error("Error deleting job:", error);
              Alert.alert("Error", "Failed to delete job");
            }
          }
        }
      ]
    );
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.job_title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         job.company_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = job.type.toLowerCase() === (selectedTab === 'jobs' ? 'full-time' : 'internship');
    return matchesSearch && matchesCategory;
  });

  const handleDateChange = (event, selectedDate) => {
    setDatePickerVisible(false);
    if (selectedDate) {
      setFormData({...formData, expiry_date: selectedDate});
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading jobs...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.mainContent}>
        <View style={styles.header}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#777" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search jobs or companies"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleButton, selectedTab === 'jobs' && styles.toggleButtonActive]}
            onPress={() => setSelectedTab('jobs')}
          >
            <Text style={[styles.toggleText, selectedTab === 'jobs' && styles.toggleTextActive]}>Jobs</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.toggleButton, selectedTab === 'internships' && styles.toggleButtonActive]}
            onPress={() => setSelectedTab('internships')}
          >
            <Text style={[styles.toggleText, selectedTab === 'internships' && styles.toggleTextActive]}>Internships</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddJob}
          >
            <Ionicons name="add" size={24} color="#fff" />
            <Text style={styles.addButtonText}>Add Job</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>{selectedTab === 'jobs' ? 'Job' : 'Internship'} Opportunities</Text>
        
        <FlatList
          data={filteredJobs}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardContent}>
                <View style={styles.headerContainer}>
                  <Text style={styles.companyName}>{item.company_name}</Text>
                  <View style={[styles.typeContainer, { backgroundColor: item.is_active ? '#e3f2fd' : '#ffebee' }]}>
                    <Text style={[styles.typeText, { color: item.is_active ? '#1976d2' : '#d32f2f' }]}>
                      {item.type} • {item.is_active ? 'Active' : 'Inactive'}
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.jobTitle}>{item.job_title}</Text>
                <View style={styles.locationContainer}>
                  <Ionicons name="location-outline" size={16} color="#666" />
                  <Text style={styles.location}>{item.location}</Text>
                  <Text style={styles.jobTypeBadge}>
                    {item.job_type === 'On-campus' ? '🏛️ On-campus' : '🌍 Off-campus'}
                  </Text>
                </View>
                
                <View style={styles.salaryContainer}>
                  <MaterialIcons name="attach-money" size={16} color="#2e7d32" />
                  <Text style={styles.salary}>{item.salary}</Text>
                </View>

                <View style={styles.eligibilityContainer}>
                  <MaterialIcons name="school" size={16} color="#000" />
                  <Text style={styles.eligibilityText}>{item.eligibility || "Not specified"}</Text>
                </View>
                
                <View style={styles.footerContainer}>
                  <Text style={styles.expiryDate}>{getDaysRemaining(item.expiry_date)}</Text>
                  {item.job_type === 'Off-campus' && item.job_link && (
                    <TouchableOpacity 
                      style={styles.linkButton}
                      onPress={() => Linking.openURL(item.job_link)}
                    >
                      <Text style={styles.linkButtonText}>Job Portal</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <View style={styles.adminActions}>
                <TouchableOpacity 
                    style={styles.dashboardButton}
                    onPress={() => navigation.navigate('JobDashboard', { jobId: item.id })}
                  >
                    <Ionicons 
                      name="stats-chart-outline" 
                      size={18} 
                      color="#fff" 
                    />
                  </TouchableOpacity>

                
                <TouchableOpacity 
                  style={[styles.actionButton, item.is_active ? styles.deactivateButton : styles.activateButton]}
                  onPress={() => toggleJobStatus(item.id, item.is_active)}
                >
                  <Ionicons 
                    name={item.is_active ? "eye-off-outline" : "eye-outline"} 
                    size={18} 
                    color="#fff" 
                  />
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteJob(item.id)}
                >
                  <Ionicons name="trash-outline" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {selectedTab} found</Text>
            </View>
          }
        />
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={addJobModalVisible}
        onRequestClose={() => {
          setAddJobModalVisible(!addJobModalVisible);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalView}>
            <ScrollView contentContainerStyle={styles.modalContent}>
              <Text style={styles.modalTitle}>Add or Edit Job</Text>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Job Title*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter job title"
                  value={formData.job_title}
                  onChangeText={(text) => setFormData({...formData, job_title: text})}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Company Name*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter company name"
                  value={formData.company_name}
                  onChangeText={(text) => setFormData({...formData, company_name: text})}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Location*</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter location"
                  value={formData.location}
                  onChangeText={(text) => setFormData({...formData, location: text})}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Salary</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter salary details"
                  value={formData.salary}
                  onChangeText={(text) => setFormData({...formData, salary: text})}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Job Type*</Text>
                <View style={styles.radioGroup}>
                  <TouchableOpacity
                    style={[styles.radioButton, !isOffCampus && styles.radioButtonSelected]}
                    onPress={() => setIsOffCampus(false)}
                  >
                    <Text style={!isOffCampus ? styles.radioButtonTextSelected : styles.radioButtonText}>
                      On-campus
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.radioButton, isOffCampus && styles.radioButtonSelected]}
                    onPress={() => setIsOffCampus(true)}
                  >
                    <Text style={isOffCampus ? styles.radioButtonTextSelected : styles.radioButtonText}>
                      Off-campus
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              {isOffCampus && (
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Job Portal Link*</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter job application link"
                    value={formData.job_link}
                    onChangeText={(text) => setFormData({...formData, job_link: text})}
                  />
                </View>
              )}
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Employment Type*</Text>
                <View style={styles.picker}>
                  <Text style={styles.pickerText}>{formData.type}</Text>
                  <View style={styles.pickerOptions}>
                    {['Full-time', 'Part-time', 'Contract', 'Internship'].map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.pickerOption,
                          formData.type === type && styles.pickerOptionSelected
                        ]}
                        onPress={() => setFormData({...formData, type})}
                      >
                        <Text style={formData.type === type ? styles.pickerOptionTextSelected : styles.pickerOptionText}>
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Eligibility</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter eligibility criteria"
                  value={formData.eligibility}
                  onChangeText={(text) => setFormData({...formData, eligibility: text})}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Expiry Date*</Text>
                <TouchableOpacity
                  style={styles.dateInput}
                  onPress={() => setDatePickerVisible(true)}
                >
                  <Text>{moment(formData.expiry_date).format('MMMM Do, YYYY')}</Text>
                  <Ionicons name="calendar" size={20} color="#555" />
                </TouchableOpacity>
                {datePickerVisible && (
                  <DateTimePicker
                    value={formData.expiry_date}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                  />
                )}
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Description*</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter job description"
                  value={formData.description}
                  onChangeText={(text) => setFormData({...formData, description: text})}
                  multiline
                  numberOfLines={4}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Requirements*</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter job requirements"
                  value={formData.requirements}
                  onChangeText={(text) => setFormData({...formData, requirements: text})}
                  multiline
                  numberOfLines={4}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Skills Required</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Enter required skills (comma separated)"
                  value={formData.skills_required}
                  onChangeText={(text) => setFormData({...formData, skills_required: text})}
                />
              </View>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setAddJobModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.submitButton]}
                  onPress={handleSubmitJob}
                >
                  <Text style={styles.submitButtonText}>Submit</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainContent: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    marginTop: 33,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  toggleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 8,
    alignItems: 'center',
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f5f5f5',
  },
  toggleButtonActive: {
    backgroundColor: '#2196f3',
    borderColor: '#2196f3',
  },
  toggleText: {
    fontSize: 14,
    color: '#555',
  },
  toggleTextActive: {
    color: '#fff',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#4caf50',
    marginLeft: 'auto',
  },
  addButtonText: {
    fontSize: 14,
    color: '#fff',
    marginLeft: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
  },
  typeContainer: {
    padding: 4,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  location: {
    fontSize: 13,
    color: '#666',
    marginLeft: 4,
    marginRight: 8,
  },
  jobTypeBadge: {
    fontSize: 12,
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  salaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  salary: {
    fontSize: 13,
    color: '#2e7d32',
    fontWeight: '500',
    marginLeft: 4,
  },
  eligibilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  eligibilityText: {
    fontSize: 13,
    color: '#555',
    marginLeft: 4,
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expiryDate: {
    fontSize: 13,
    color: '#e53935',
    fontStyle: 'italic',
  },
  linkButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  linkButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  adminActions: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderLeftWidth: 1,
    borderLeftColor: '#ddd',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  editButton: {
    backgroundColor: '#ff9800',
  },
  activateButton: {
    backgroundColor: '#4caf50',
  },
  deactivateButton: {
    backgroundColor: '#f44336',
  },
  deleteButton: {
    backgroundColor: '#9e9e9e',
  },
  error: {
    color: "red",
    fontSize: 18,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#777',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalContent: {
    paddingBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  radioGroup: {
    flexDirection: 'row',
    marginTop: 8,
  },
  radioButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    marginRight: 8,
  },
  radioButtonSelected: {
    borderColor: '#2196f3',
    backgroundColor: '#e3f2fd',
  },
  radioButtonText: {
    color: '#555',
  },
  radioButtonTextSelected: {
    color: '#2196f3',
    fontWeight: '600',
  },
  picker: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
  },
  pickerText: {
    fontSize: 14,
  },
  pickerOptions: {
    marginTop: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pickerOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  pickerOptionSelected: {
    borderColor: '#2196f3',
    backgroundColor: '#e3f2fd',
  },
  pickerOptionText: {
    fontSize: 12,
    color: '#555',
  },
  pickerOptionTextSelected: {
    color: '#2196f3',
    fontWeight: '600',
  },
  dateInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#555',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#2196f3',
    marginLeft: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  dashboardButton: {
  backgroundColor: 'orange',
  padding: 10,
  borderRadius: 20,
  alignItems: 'center',
  justifyContent: 'center',
},
});

export default HomeScreen;