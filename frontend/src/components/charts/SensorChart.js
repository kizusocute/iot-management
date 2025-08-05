import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Box, CircularProgress } from '@mui/material';
import moment from 'moment';
import deviceService from '../../services/deviceService';
import socketService from '../../services/socket';

const SensorChart = ({ deviceId }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistoricalData();
    subscribeToRealtimeData();

    return () => {
      socketService.unsubscribeFromDevice(deviceId);
    };
  }, [deviceId]);

  const loadHistoricalData = async () => {
    try {
      setLoading(true);
      const response = await deviceService.getHistoryData(deviceId, 20);
      if (response.success) {
        const formattedData = response.data.map(item => ({
          time: moment(item.timestamp).format('HH:mm'),
          temperature: item.temperature,
          humidity: item.humidity,
          light: item.light_level
        })).reverse();
        setData(formattedData);
      }
    } catch (error) {
      console.error('Failed to load historical data:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToRealtimeData = () => {
    socketService.subscribeToDevice(deviceId);
    
    socketService.onSensorData((update) => {
      if (update.device_id === deviceId) {
        const newPoint = {
          time: moment().format('HH:mm'),
          temperature: update.data.temperature,
          humidity: update.data.humidity,
          light: update.data.light_level
        };
        
        setData(prev => {
          const newData = [...prev, newPoint];
          // Keep only last 20 points
          return newData.slice(-20);
        });
      }
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height={300}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line 
          type="monotone" 
          dataKey="temperature" 
          stroke="#ff7300" 
          name="Temperature (°C)"
          strokeWidth={2}
        />
        <Line 
          type="monotone" 
          dataKey="humidity" 
          stroke="#2196f3" 
          name="Humidity (%)"
          strokeWidth={2}
        />
        <Line 
          type="monotone" 
          dataKey="light" 
          stroke="#4caf50" 
          name="Light (%)"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default SensorChart;