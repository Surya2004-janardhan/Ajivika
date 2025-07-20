import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  TextInput,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons, MaterialIcons, FontAwesome, Entypo } from "@expo/vector-icons";
import CONFIG from '../config';
import moment from 'moment';

const { width } = Dimensions.get('window');

const HomeScreen = ({ route }) => {
  const { userId , deviceToken } = route.params;
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("jobs");
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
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
        
        
        const user_response = await fetch(`${CONFIG.API_BASE_URL}/users?userId=${userId}`);
        const user_data = await user_response.json();
        const filteredData = data.filter(item => {
        const genderMatch = item.gender === 'both' || item.gender === user_data.gender;
        const backlogsMatch = item.backlogs >= user_data.backlogs;
        const yearMatch = item.eligibility.includes(String(user_data.year_of_passedout));
        const groupMatch = item.group.includes(user_data.group);

        return genderMatch && backlogsMatch && yearMatch && groupMatch;
      });
      const formattedJobs = filteredData.map((job) => ({
      id: job.id.toString(),
      company_name: job.company_name,
      job_title: job.job_title,
      location: job.location,
      salary: job.salary,
      type: job.type,
      expiry_date: getDaysRemaining(job.expiry_date),
      category:
      job.type.toLowerCase() === 'internship'
      ? 'internships'
      : job.type.toLowerCase() === 'hackathon'
      ? 'hackathons'
      : 'jobs', 
        eligibility: job.eligibility || 'Not specified',
        job_type: job.job_type,
        posted_date: job.posted_date,
        description: job.description,
        requirements: job.requirements,
        gender: job.gender,
        group: job.group,
        backlogs: job.backlogs,
        company_logo: job.company_logo,
        job_link: job.job_link,
        status: job.status,
      }));


      setJobs(formattedJobs);
      setLoading(false);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setError("Failed to fetch jobs");
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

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

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        onPress: async () => {
          try {
              const response = await fetch(`${CONFIG.API_BASE_URL}/delete-token`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                token: deviceToken
              })
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
              throw new Error(result.message || 'Failed to delete token');
            }          navigation.navigate("Login");
            
          } catch (error) {
            console.error('Logout error:', error);
            navigation.navigate("Login");
          }
        },
      },
    ]);
  };

  const filteredJobs = jobs.filter(job => {
  const matchesSearch =
    job.job_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.company_name.toLowerCase().includes(searchQuery.toLowerCase());

  const matchesCategory = job.category === selectedTab;

  return matchesSearch && matchesCategory;
  });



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
      {/* Sidebar */}
      {sidebarVisible && (
        <View style={styles.sidebar}>
          <TouchableOpacity 
            style={styles.sidebarCloseButton}
            onPress={() => setSidebarVisible(false)}
          >
            <Entypo name="cross" size={24} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.sidebarHeader}>
            <FontAwesome name="user-circle" size={60} color="#fff" />
            <Text style={styles.sidebarUsername}>User Profile</Text>
          </View>
          
          <View style={styles.sidebarMenu}>
            <TouchableOpacity 
              style={styles.sidebarItem}
              onPress={() => {
                navigation.navigate("HomeScreen", { userId ,deviceToken});
                setSidebarVisible(false);
              }}
            >
              <Ionicons name="home" size={24} color="#fff" />
              <Text style={styles.sidebarItemText}>Home</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.sidebarItem}
              onPress={() => {
                navigation.navigate("ApplicationsScreen", { userId });
                setSidebarVisible(false);
              }}
            >
              <Ionicons name="document-text" size={24} color="#fff" />
              <Text style={styles.sidebarItemText}>Applications</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.sidebarItem}
              onPress={() => {
                navigation.navigate("ProfileScreen", { userId });
                setSidebarVisible(false);
              }}
            >
              <Ionicons name="person" size={24} color="#fff" />
              <Text style={styles.sidebarItemText}>Profile</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.sidebarItem}
              onPress={() => {
                navigation.navigate("ContactScreen");
                setSidebarVisible(false);
              }}
            >
              <Ionicons name="call" size={24} color="#fff" />
              <Text style={styles.sidebarItemText}>Contact</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.sidebarItem}
              onPress={() => {
                setSidebarVisible(false);
                handleLogout();
              }}
            >
              <Ionicons name="log-out" size={24} color="#fff" />
              <Text style={styles.sidebarItemText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Main Content */}
      <View style={[styles.mainContent, sidebarVisible && styles.mainContentShifted]}>
        {/* Header with search and icons */}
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
          
          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate("Updates", { userId })}>
              <Ionicons name="notifications-outline" size={24} color="#333" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.iconButton} 
              onPress={() => setSidebarVisible(!sidebarVisible)}
            >
              <FontAwesome name="user-circle" size={24} color="#333" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Jobs/Internships toggle */}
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
            style={[styles.toggleButton, selectedTab === 'hackathons' && styles.toggleButtonActive]}
            onPress={() => setSelectedTab('hackathons')}
          >
            <Text style={[styles.toggleText, selectedTab === 'hackathons' && styles.toggleTextActive]}>Hackathons</Text>
          </TouchableOpacity>

        </View>

        <Text style={styles.title}>
          {selectedTab === 'jobs' ? 'Job' : 
           selectedTab === 'internships' ? 'Internship' : 
           'Hackathon'} Opportunities
        </Text>


        <FlatList
          data={filteredJobs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate("JobDetails", { jobId: item.id, userId })
              }
            >
              <View style={styles.cardContent}>
                <View style={styles.headerContainer}>
                  <Text style={styles.companyName}>{item.company_name}</Text>
                  <View style={styles.typeContainer}>
                    <Text style={styles.typeText}>{item.type}</Text>
                  </View>
                </View>
                
                <Text style={styles.jobTitle}>{item.job_title}</Text>
                <View style={styles.locationContainer}>
                  <Ionicons name="location-outline" size={16} color="#666" />
                  <Text style={styles.location}>{item.location}</Text>
                </View>
                
                <View style={styles.salaryContainer}>
                  <MaterialIcons name="attach-money" size={16} color="#2e7d32" />
                  <Text style={styles.salary}> Package : {item.salary}</Text>
                </View>

                <View style={styles.eligibilityContainer}>
                  <MaterialIcons name="school" size={16} color="#000" />
                  <Text style={styles.eligibilityText}>{item.eligibility} passedouts </Text>
                </View>
                
                <View style={styles.footerContainer}>
                  <Text style={styles.expiryDate}>{item.expiry_date}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {selectedTab} found</Text>
            </View>
          }
        />
      </View>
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
  mainContentShifted: {
    transform: [{ translateX: width * 0.6 }],
    borderLeftWidth: 1,
    borderLeftColor: '#ddd',
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: width * 0.7,
    backgroundColor: '#2196f3',
    zIndex: 100,
    padding: 20,
    paddingTop: 50,
  },
  sidebarCloseButton: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  sidebarHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  sidebarUsername: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
  },
  sidebarMenu: {
    marginTop: 20,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.2)',
  },
  sidebarItemText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 15,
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
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 16,
  },
  toggleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 8,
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
    height: 190,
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
    backgroundColor: '#e3f2fd',
    padding: 4,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 12,
    color: '#1976d2',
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
  },
  location: {
    fontSize: 13,
    color: '#666',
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
});

export default HomeScreen;