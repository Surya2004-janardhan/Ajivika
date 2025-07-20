import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
  Platform,
  StatusBar
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import CONFIG from '../config';
import { LinearGradient } from 'expo-linear-gradient';

const avatarInitials = (name = '') => {
  return name
    .split(' ')
    .map((part) => part[0]?.toUpperCase())
    .join('')
    .slice(0, 2);
};

const JobDashboardScreen = ({ route, navigation }) => {
  const { jobId, jobTitle } = route.params;
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardData, setDashboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    byYear: {},
    byCampus: { aec: 0, acet: 0 }

  });
  const [selectedCampus, setSelectedCampus] = useState('aec'); // 'aec' or 'acet'

  const fetchDashboardData = async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await fetch(
        `${CONFIG.API_BASE_URL}/jobs/${jobId}/dashboard`
      );
      if (!response.ok) throw new Error(`HTTP error ${response.status}`);
      const data = await response.json();
      setDashboardData(Array.isArray(data) ? data : []);
      // Calculate statistics
      const yearGroups = {};
      data.forEach(item => {
        const year = item.group || 'Unknown';
        yearGroups[year] = (yearGroups[year] || 0) + 1;
      });
      const campusGroups = { aec: 0, acet: 0 };
      data.forEach(item => {
        if (item.campus === 'AEC') campusGroups.aec++;
        if (item.campus === 'ACET') campusGroups.acet++;
      });
      setStats({
        total: data.length,
        byYear: yearGroups,
        byCampus: campusGroups
      });
    } catch (err) {
      setError('Failed to fetch data. Please try again.');
      setDashboardData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [jobId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  }, [jobId]);

  const filteredData = dashboardData.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.roll_number || '').toString().toLowerCase().includes(q) ||
      (item.name || '').toLowerCase().includes(q) ||
      (item.mail || '').toLowerCase().includes(q) ||
      (item.contact || '').toString().toLowerCase().includes(q) ||
      (item.group || '').toLowerCase().includes(q)
    );
  });

  const downloadAsXLS = async () => {
    try {
      setLoading(true);
      const dataToExport = filteredData.filter(item => 
        selectedCampus === 'aec' ? item.campus === 'AEC' : item.campus === 'ACET'
      );
      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Dashboard');
      const xlsData = XLSX.write(workbook, {
        type: 'base64',
        bookType: 'xlsx',
      });
      const uri = FileSystem.documentDirectory + `job_${jobId}_${selectedCampus}_applicants.xlsx`;
      await FileSystem.writeAsStringAsync(uri, xlsData, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await Sharing.shareAsync(uri);
    } catch (err) {
      Alert.alert('Export Failed', 'Unable to export to Excel.');
    } finally {
      setLoading(false);
    }
  };

  const getYearColor = (yearGroup = '') => {
    const colors = {
      '1': '#4E9F3D',
      '2': '#FFA500',
      '3': '#FF5733',
      '4': '#4285F4',
      'first': '#4E9F3D',
      'second': '#FFA500',
      'third': '#FF5733',
      'fourth': '#4285F4',
    };
    
    const key = (yearGroup || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    return colors[key] || '#CCCCCC';
  };

  const renderCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.avatar, { backgroundColor: getYearColor(item.group) }]}>
          <Text style={styles.avatarText}>
            {avatarInitials(item.name || item.roll_number)}
          </Text>
        </View>
        <View style={styles.cardHeaderContent}>
          <Text style={styles.name} numberOfLines={1}>{item.name || 'N/A'}</Text>
          <Text style={styles.rollNo}>{item.roll_number}</Text>
          <Text style={styles.yearText}>{item.year_of_passedout}</Text>
        </View>
        <View style={styles.yearBadgeContainer}>
          <View style={[styles.yearBadge, { backgroundColor: getYearColor(item.group) }]}>
            <Text style={styles.yearBadgeText}>{item.group || 'N/A'}</Text>
          </View>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.detailRow}>
          <Ionicons name="mail-outline" size={16} color="#6B7280" />
          <Text style={styles.cardDetail} numberOfLines={1}>
            {item.mail || 'N/A'}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={16} color="#6B7280" />
          <Text style={styles.cardDetail}>
            {item.contact || 'N/A'}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time-outline" size={16} color="#6B7280" />
          <Text style={styles.cardDetail}>
            {item.applied_date ? new Date(item.applied_date).toLocaleString() : 'N/A'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderYearStat = (year, count) => (
    <View key={year} style={styles.statItem}>
      <View style={[styles.statIndicator, { backgroundColor: getYearColor(year) }]} />
      <Text style={styles.statYear}>{year}</Text>
      <Text style={styles.statCount}>{count}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#3B82F6" barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient
        colors={['#3B82F6', '#2563EB']}
        style={styles.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {jobTitle || `Job ID: ${jobId}`}
          </Text>
          <Text style={styles.headerSubtitle}>
            {stats.total} {stats.total === 1 ? 'Applicant' : 'Applicants'}
          </Text>
        </View>
      </LinearGradient>

      {/* Stats Bar */}
      <View style={styles.statsContainer}>
        {Object.entries(stats.byYear).map(([year, count]) => 
          renderYearStat(year, count)
        )}
      </View>

      {/* Campus Toggle */}
      <View style={styles.campusToggleContainer}>
        <TouchableOpacity
          style={[
            styles.campusToggleButton,
            selectedCampus === 'aec' && styles.campusToggleButtonActive
          ]}
          onPress={() => setSelectedCampus('aec')}
        >
          <Text style={[
            styles.campusToggleText,
            selectedCampus === 'aec' && styles.campusToggleTextActive
          ]}>
            AEC ({stats.byCampus.aec})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.campusToggleButton,
            selectedCampus === 'acet' && styles.campusToggleButtonActive
          ]}
          onPress={() => setSelectedCampus('acet')}
        >
          <Text style={[
            styles.campusToggleText,
            selectedCampus === 'acet' && styles.campusToggleTextActive
          ]}>
            ACET ({stats.byCampus.acet})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search & Download Row */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${selectedCampus.toUpperCase()} applicants...`}
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
        </View>
        <TouchableOpacity 
          onPress={downloadAsXLS} 
          style={styles.downloadButton}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <MaterialIcons name="file-download" size={22} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {error ? (
          <View style={styles.errorContainer}>
            <MaterialIcons name="error-outline" size={48} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={fetchDashboardData}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : filteredData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#E5E7EB" />
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No matching applicants found' : 'No applicants yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try a different search term' : 'Check back later for applications'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredData.filter(item => 
              selectedCampus === 'aec' ? item.campus === 'AEC' : item.campus === 'ACET'
            )}
            keyExtractor={(item) => `${item.id}_${item.roll_number}`}
            renderItem={renderCard}
            refreshControl={
              <RefreshControl 
                refreshing={refreshing} 
                onRefresh={onRefresh}
                tintColor="#3B82F6"
              />
            }
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  backButton: {
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E5E7EB',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    marginTop: -10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  statIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginBottom: 6,
  },
  statYear: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
    marginBottom: 2,
  },
  statCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  campusToggleContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    overflow: 'hidden',
  },
  campusToggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  campusToggleButtonActive: {
    backgroundColor: '#3B82F6',
  },
  campusToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  campusToggleTextActive: {
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
    paddingVertical: 0,
  },
  downloadButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardHeaderContent: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  rollNo: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  yearText: {
    fontSize: 12,
    color: '#6B7280',
  },
  yearBadgeContainer: {
    marginLeft: 8,
  },
  yearBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  yearBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardBody: {
    marginLeft: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardDetail: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 8,
    flex: 1,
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
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#374151',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    textAlign: 'center',
  },
  listContainer: {
    paddingBottom: 24,
  },
});

export default JobDashboardScreen;