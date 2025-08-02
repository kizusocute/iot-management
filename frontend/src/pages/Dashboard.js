import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  Devices as DevicesIcon,
  WifiTethering,
  WifiTetheringOff,
  Thermostat,
  WaterDrop,
  LightMode
} from '@mui/icons-material';
import deviceService from '../services/deviceService';
import socketService from '../services/socket';
import SensorChart from '../components/charts/SensorChart';

const Dashboard = () => {
  const [devices, setDevices] = useState([]);
  const [sensorData, setSensorData] = useState({});
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalDevices: 0,
    onlineDevices: 0,
    avgTemperature: 0,
    avgHumidity: 0,
    avgLight: 0
  });

  useEffect(() => {
    loadDashboardData();
    setupRealtimeListeners();

    return () => {
      socketService.removeAllListeners();
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Load devices
      const devicesResponse = await deviceService.getAllDevices();
      if (devicesResponse.success) {
        setDevices(devicesResponse.data);
        
        // Calculate stats
        const onlineCount = devicesResponse.data.filter(d => d.status === 'online').length;
        setStats(prev => ({
          ...prev,
          totalDevices: devicesResponse.data.length,
          onlineDevices: onlineCount
        }));

        // Load current data for each device
        for (const device of devicesResponse.data) {
          try {
            const dataResponse = await deviceService.getCurrentData(device.device_id);
            if (dataResponse.success && dataResponse.data) {
              setSensorData(prev => ({
                ...prev,
                [device.device_id]: dataResponse.data
              }));
            }
          } catch (error) {
            console.error(`Failed to load data for ${device.device_id}:`, error);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeListeners = () => {
    // Listen for sensor data updates
    socketService.onSensorData((data) => {
      setSensorData(prev => ({
        ...prev,
        [data.device_id]: data.data
      }));
    });

    // Listen for device status changes
    socketService.onDeviceStatus((data) => {
      setDevices(prev => prev.map(device => 
        device.device_id === data.device_id 
          ? { ...device, status: data.status }
          : device
      ));
    });
  };

  const calculateAverages = () => {
    const dataValues = Object.values(sensorData);
    if (dataValues.length === 0) return;

    const avgTemp = dataValues.reduce((sum, d) => sum + (d.temperature || 0), 0) / dataValues.length;
    const avgHum = dataValues.reduce((sum, d) => sum + (d.humidity || 0), 0) / dataValues.length;
    const avgLight = dataValues.reduce((sum, d) => sum + (d.light_level || 0), 0) / dataValues.length;

    setStats(prev => ({
      ...prev,
      avgTemperature: avgTemp.toFixed(1),
      avgHumidity: avgHum.toFixed(1),
      avgLight: Math.round(avgLight)
    }));
  };

  useEffect(() => {
    calculateAverages();
  }, [sensorData]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Total Devices
                  </Typography>
                  <Typography variant="h3">
                    {stats.totalDevices}
                  </Typography>
                </Box>
                <DevicesIcon sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Online
                  </Typography>
                  <Typography variant="h3" color="success.main">
                    {stats.onlineDevices}
                  </Typography>
                </Box>
                <WifiTethering sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Avg Temperature
                  </Typography>
                  <Typography variant="h3">
                    {stats.avgTemperature}°C
                  </Typography>
                </Box>
                <Thermostat sx={{ fontSize: 40, color: 'error.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Avg Humidity
                  </Typography>
                  <Typography variant="h3">
                    {stats.avgHumidity}%
                  </Typography>
                </Box>
                <WaterDrop sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Device Status Grid */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Device Status Overview
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {devices.map((device) => (
                <Grid item xs={12} sm={6} md={4} key={device.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Typography variant="h6">{device.name}</Typography>
                        <Chip
                          label={device.status}
                          color={device.status === 'online' ? 'success' : 'default'}
                          size="small"
                        />
                      </Box>
                      <Typography variant="body2" color="textSecondary" gutterBottom>
                        {device.device_id}
                      </Typography>
                      {sensorData[device.device_id] && (
                        <Box sx={{ mt: 2 }}>
                          <Grid container spacing={1}>
                            <Grid item xs={4}>
                              <Box textAlign="center">
                                <Thermostat color="error" />
                                <Typography variant="body2">
                                  {sensorData[device.device_id].temperature}°C
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={4}>
                              <Box textAlign="center">
                                <WaterDrop color="info" />
                                <Typography variant="body2">
                                  {sensorData[device.device_id].humidity}%
                                </Typography>
                              </Box>
                            </Grid>
                            <Grid item xs={4}>
                              <Box textAlign="center">
                                <LightMode color="warning" />
                                <Typography variant="body2">
                                  {sensorData[device.device_id].light_level}%
                                </Typography>
                              </Box>
                            </Grid>
                          </Grid>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </Grid>

        {/* Charts */}
        {devices.filter(d => d.status === 'online').map((device) => (
          <Grid item xs={12} md={6} key={device.id}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                {device.name} - Sensor History
              </Typography>
              <SensorChart deviceId={device.device_id} />
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Dashboard;