import React, { useState, useEffect } from 'react';
import ControlHistory from '../components/devices/ControlHistory';

import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  CircularProgress,
  Chip,
  IconButton,
  Tab,
  Tabs
} from '@mui/material';
import {
  ArrowBack,
  WifiTethering,
  WifiTetheringOff,
  Refresh
} from '@mui/icons-material';
import deviceService from '../services/deviceService';
import socketService from '../services/socket';
import DeviceControl from '../components/devices/DeviceControl';
import SensorChart from '../components/charts/SensorChart';
import moment from 'moment';

const DeviceDetail = () => {
  const { deviceId } = useParams();
  const navigate = useNavigate();
  const [device, setDevice] = useState(null);
  const [sensorData, setSensorData] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    loadDeviceDetails();
    socketService.subscribeToDevice(deviceId);
    setupRealtimeListeners();

    return () => {
      socketService.unsubscribeFromDevice(deviceId);
    };
  }, [deviceId]);

  const loadDeviceDetails = async () => {
    try {
      setLoading(true);
      
      const deviceResponse = await deviceService.getDevice(deviceId);
      if (deviceResponse.success) {
        setDevice(deviceResponse.data);
      }

      const dataResponse = await deviceService.getCurrentData(deviceId);
      if (dataResponse.success) {
        setSensorData(dataResponse.data);
      }

      const statsResponse = await deviceService.getStatistics(deviceId);
      if (statsResponse.success) {
        setStatistics(statsResponse.data);
      }
    } catch (error) {
      console.error('Failed to load device details:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeListeners = () => {
    socketService.onSensorData((data) => {
      if (data.device_id === deviceId) {
        setSensorData(data.data);
      }
    });

    socketService.onDeviceStatus((data) => {
      if (data.device_id === deviceId) {
        setDevice(prev => prev ? { ...prev, status: data.status } : null);
      }
    });
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleRefresh = () => {
    loadDeviceDetails();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!device) {
    return (
      <Box>
        <Typography>Device not found</Typography>
        <Button onClick={() => navigate('/devices')}>Back to devices</Button>
      </Box>
    );
  }

  const isOnline = device.status === 'online';

  return (
    <Box>
      {/* Header */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
        <Box display="flex" alignItems="center">
          <IconButton onClick={() => navigate('/devices')} sx={{ mr: 2 }}>
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h4">{device.name}</Typography>
            <Typography variant="body2" color="textSecondary">
              {device.device_id}
            </Typography>
          </Box>
        </Box>
        <Box display="flex" alignItems="center" gap={2}>
          <Chip
            icon={isOnline ? <WifiTethering /> : <WifiTetheringOff />}
            label={device.status}
            color={isOnline ? 'success' : 'default'}
          />
          <IconButton onClick={handleRefresh}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Overview" />
          <Tab label="Control" disabled={!isOnline} />
          <Tab label="History" />
          <Tab label="Settings" />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {activeTab === 0 && (
        <>
          <Grid container spacing={3}>
            {/* Current Sensor Data */}
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Current Sensor Data
                </Typography>
                {sensorData ? (
                  <Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Temperature
                      </Typography>
                      <Typography variant="h4">
                        {sensorData.temperature}°C
                      </Typography>
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Humidity
                      </Typography>
                      <Typography variant="h4">
                        {sensorData.humidity}%
                      </Typography>
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary">
                        Light Level
                      </Typography>
                      <Typography variant="h4">
                        {sensorData.light_level}%
                      </Typography>
                    </Box>
                    <Typography variant="caption" color="textSecondary">
                      Last update: {moment(sensorData.timestamp).format('HH:mm:ss')}
                    </Typography>
                  </Box>
                ) : (
                  <Typography color="textSecondary">
                    No data available
                  </Typography>
                )}
              </Paper>
            </Grid>

            {/* Statistics */}
            <Grid item xs={12} md={8}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  24 Hour Statistics
                </Typography>
                {statistics ? (
                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <Box textAlign="center">
                        <Typography variant="body2" color="textSecondary">
                          Avg Temperature
                        </Typography>
                        <Typography variant="h5">
                          {parseFloat(statistics.avg_temperature).toFixed(1)}°C
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Min: {parseFloat(statistics.min_temperature).toFixed(1)} / 
                          Max: {parseFloat(statistics.max_temperature).toFixed(1)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box textAlign="center">
                        <Typography variant="body2" color="textSecondary">
                          Avg Humidity
                        </Typography>
                        <Typography variant="h5">
                          {parseFloat(statistics.avg_humidity).toFixed(1)}%
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Min: {parseFloat(statistics.min_humidity).toFixed(1)} / 
                          Max: {parseFloat(statistics.max_humidity).toFixed(1)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box textAlign="center">
                        <Typography variant="body2" color="textSecondary">
                          Avg Light
                        </Typography>
                        <Typography variant="h5">
                          {parseFloat(statistics.avg_light).toFixed(0)}%
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Total readings: {statistics.total_readings}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                ) : (
                  <Typography color="textSecondary">
                    No statistics available
                  </Typography>
                )}
              </Paper>
            </Grid>
          </Grid>

          {/* Sensor Chart moved out of Grid */}
          <Box mt={3}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Sensor History
              </Typography>
              <SensorChart deviceId={deviceId} />
            </Paper>
          </Box>
        </>
      )}

      {activeTab === 1 && isOnline && (
        <DeviceControl deviceId={deviceId} />
      )}

      {activeTab === 2 && (
        <ControlHistory deviceId={deviceId} />
      )}

      {activeTab === 3 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Device Settings
          </Typography>
          <Typography color="textSecondary">
            Device configuration will be implemented here
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default DeviceDetail;
