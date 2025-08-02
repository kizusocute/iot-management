import React, { useState, useEffect } from 'react';


import {
  Paper,
  Typography,
  Grid,
  Switch,
  Box,
  Button,
  CircularProgress,
  Alert,
  FormControlLabel
} from '@mui/material';
import {
  Lightbulb,
  LightbulbOutlined,
  Refresh
} from '@mui/icons-material';
import deviceService from '../../services/deviceService';
import socketService from '../../services/socket';
import { useAuth } from '../../contexts/AuthContext';

const DeviceControl = ({ deviceId }) => {
  const { isAdmin, user } = useAuth();
  const [ledStates, setLedStates] = useState({
    led1: false,
    led2: false,
    led3: false
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [updating, setUpdating] = useState({
    led1: false,
    led2: false,
    led3: false
  });
  const [lastControlInfo, setLastControlInfo] = useState(null);
//maybe error


  // Add to useEffect
  useEffect(() => {
    loadCurrentState();
    setupRealtimeListener();
  
    // Listen for control updates from other users
    socketService.socket?.on('control_update', (data) => {
      if (data.device_id === deviceId) {
        setMessage({ 
          type: 'info', 
          text: `Device controlled by ${data.controlled_by}` 
        });
        loadCurrentState(); // Reload state
      }
    });

    return () => {
      socketService.socket?.off('control_update');
    };
  }, [deviceId]);

  const loadCurrentState = async () => {
    try {
      const response = await deviceService.getControlState(deviceId);
      if (response.success && response.data) {
        setLedStates({
          led1: response.data.led1_status,
          led2: response.data.led2_status,
          led3: response.data.led3_status
        });
        setLastControlInfo({
          updated_by_username: response.data.updated_by_username,
          timestamp: response.data.timestamp
      });
      }
    } catch (error) {
      console.error('Failed to load control state:', error);
    }
  };

  const setupRealtimeListener = () => {
    socketService.onControlResponse((data) => {
      if (data.device_id === deviceId && data.success) {
        setLedStates(data.state);
        setMessage({ type: 'success', text: 'Control command executed successfully' });
        setUpdating({ led1: false, led2: false, led3: false });
        setTimeout(() => setMessage(null), 3000);
      }
    });
  };

  const handleLedToggle = async (ledNumber) => {
    const ledKey = `led${ledNumber}`;
  
    // Tạo object chứa tất cả LED states với state mới cho LED được toggle
    const newStates = {
        led1: ledStates.led1,
        led2: ledStates.led2,
        led3: ledStates.led3,
        [ledKey]: !ledStates[ledKey]  // Chỉ thay đổi LED được click
    };
  
    setUpdating(prev => ({ ...prev, [ledKey]: true }));
    setMessage(null);

    try {
        // Gửi tất cả 3 LED states
        const response = await deviceService.controlDevice(deviceId, newStates);

        if (response.success) {
        // State will be updated via WebSocket
        } else {
           setMessage({ type: 'error', text: 'Failed to control LED' });
           setUpdating(prev => ({ ...prev, [ledKey]: false }));
        }
    } catch (error) {
        console.error('Control error:', error);
        setMessage({ type: 'error', text: 'Failed to send control command' });
        setUpdating(prev => ({ ...prev, [ledKey]: false }));
    }
};

  const handleAllOn = async () => {
    setLoading(true);
    try {
      await deviceService.controlDevice(deviceId, {
        led1: true,
        led2: true,
        led3: true
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to turn all LEDs on' });
    } finally {
      setLoading(false);
    }
  };

  const handleAllOff = async () => {
    setLoading(true);
    try {
      await deviceService.controlDevice(deviceId, {
        led1: false,
        led2: false,
        led3: false
      });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to turn all LEDs off' });
    } finally {
      setLoading(false);
    }
  };

  const ledInfo = [
    { number: 1, color: 'Red', icon: '🔴' },
    { number: 2, color: 'Green', icon: '🟢' },
    { number: 3, color: 'Blue', icon: '🔵' }
  ];

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6">LED Control</Typography>
            <Box>
              <Button
                size="small"
                onClick={handleAllOn}
                disabled={loading}
                sx={{ mr: 1 }}
              >
                All On
              </Button>
              <Button
                size="small"
                onClick={handleAllOff}
                disabled={loading}
                variant="outlined"
              >
                All Off
              </Button>
            </Box>
          </Box>

          {message && (
            <Alert severity={message.type} sx={{ mb: 2 }}>
              {message.text}
            </Alert>
          )}

          {!isAdmin && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Note: Only administrators can control LEDs when multiple users are online
            </Alert>
          )}

          <Grid container spacing={3}>
            {ledInfo.map((led) => (
              <Grid item xs={12} sm={4} key={led.number}>
                <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="h2" sx={{ mb: 2 }}>
                    {led.icon}
                  </Typography>
                  <Typography variant="h6" gutterBottom>
                    LED {led.number} ({led.color})
                  </Typography>
                  <Box display="flex" justifyContent="center" alignItems="center" sx={{ mt: 2 }}>
                    {updating[`led${led.number}`] ? (
                      <CircularProgress size={24} />
                    ) : (
                      <>
                        <LightbulbOutlined />
                        <FormControlLabel
                          control={
                            <Switch
                              checked={ledStates[`led${led.number}`]}
                              onChange={() => handleLedToggle(led.number)}
                              color="primary"
                            />
                          }
                          label={ledStates[`led${led.number}`] ? 'ON' : 'OFF'}
                          sx={{ ml: 1 }}
                        />
                        <Lightbulb 
                          sx={{ 
                            color: ledStates[`led${led.number}`] ? 'warning.main' : 'action.disabled' 
                          }} 
                        />
                      </>
                    )}
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              Last updated by: {lastControlInfo?.updated_by_username || 'Unknown'} 
              at {lastControlInfo?.timestamp ? 
                new Date(lastControlInfo.timestamp).toLocaleTimeString() : 
                'Unknown'}
            </Typography>
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default DeviceControl;