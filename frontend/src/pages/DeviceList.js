import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  CircularProgress,
  TextField,
  InputAdornment
} from '@mui/material';
import { Search, Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import deviceService from '../services/deviceService';
import DeviceCard from '../components/devices/DeviceCard';
import socketService from '../services/socket';

const DeviceList = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState([]);
  const [sensorData, setSensorData] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadDevices();
    setupRealtimeListeners();

    return () => {
      devices.forEach(device => {
        socketService.unsubscribeFromDevice(device.device_id);
      });
    };
  }, []);

  const loadDevices = async () => {
    try {
      setLoading(true);
      const response = await deviceService.getAllDevices();
      if (response.success) {
        setDevices(response.data);
        
        // Subscribe to each device
        response.data.forEach(device => {
          socketService.subscribeToDevice(device.device_id);
          // Load current data
          loadDeviceData(device.device_id);
        });
      }
    } catch (error) {
      console.error('Failed to load devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadDeviceData = async (deviceId) => {
    try {
      const response = await deviceService.getCurrentData(deviceId);
      if (response.success && response.data) {
        setSensorData(prev => ({
          ...prev,
          [deviceId]: response.data
        }));
      }
    } catch (error) {
      console.error(`Failed to load data for ${deviceId}:`, error);
    }
  };

  const setupRealtimeListeners = () => {
    socketService.onSensorData((data) => {
      setSensorData(prev => ({
        ...prev,
        [data.device_id]: data.data
      }));
    });

    socketService.onDeviceStatus((data) => {
      setDevices(prev => prev.map(device => 
        device.device_id === data.device_id 
          ? { ...device, status: data.status }
          : device
      ));
    });
  };

  const handleDeviceClick = (deviceId) => {
    navigate(`/devices/${deviceId}`);
  };

  const filteredDevices = devices.filter(device =>
    device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    device.device_id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Devices</Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/devices/new')}
        >
          Add Device
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search devices..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      <Grid container spacing={3}>
        {filteredDevices.map((device) => (
          <Grid item xs={12} sm={6} md={4} key={device.id}>
            <DeviceCard
              device={device}
              sensorData={sensorData[device.device_id]}
              onClick={() => handleDeviceClick(device.device_id)}
            />
          </Grid>
        ))}
      </Grid>

      {filteredDevices.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="textSecondary">
            No devices found
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default DeviceList;