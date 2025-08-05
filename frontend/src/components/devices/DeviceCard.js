import React from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Chip,
  Button,
  Grid
} from '@mui/material';
import {
  WifiTethering,
  WifiTetheringOff,
  Thermostat,
  WaterDrop,
  LightMode,
  ArrowForward
} from '@mui/icons-material';

const DeviceCard = ({ device, sensorData, onClick }) => {
  const isOnline = device.status === 'online';

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 4
        }
      }}
      onClick={onClick}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography variant="h6" component="h2">
              {device.name}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              {device.device_id}
            </Typography>
          </Box>
          <Chip
            icon={isOnline ? <WifiTethering /> : <WifiTetheringOff />}
            label={device.status}
            color={isOnline ? 'success' : 'default'}
            size="small"
          />
        </Box>

        {isOnline && sensorData && (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={4}>
              <Box display="flex" alignItems="center" flexDirection="column">
                <Thermostat color="error" />
                <Typography variant="h6">
                  {sensorData.temperature}°C
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Temperature
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box display="flex" alignItems="center" flexDirection="column">
                <WaterDrop color="info" />
                <Typography variant="h6">
                  {sensorData.humidity}%
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Humidity
                </Typography>
              </Box>
            </Grid>
            <Grid item xs={4}>
              <Box display="flex" alignItems="center" flexDirection="column">
                <LightMode color="warning" />
                <Typography variant="h6">
                  {sensorData.light_level}%
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Light
                </Typography>
              </Box>
            </Grid>
          </Grid>
        )}

        {!isOnline && (
          <Box sx={{ mt: 2, textAlign: 'center', py: 3 }}>
            <Typography color="textSecondary">
              Device is offline
            </Typography>
            {device.last_seen && (
              <Typography variant="caption" color="textSecondary">
                Last seen: {new Date(device.last_seen).toLocaleString()}
              </Typography>
            )}
          </Box>
        )}
      </CardContent>
      <CardActions>
        <Button 
          size="small" 
          endIcon={<ArrowForward />}
          fullWidth
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
        >
          View Details
        </Button>
      </CardActions>
    </Card>
  );
};

export default DeviceCard;