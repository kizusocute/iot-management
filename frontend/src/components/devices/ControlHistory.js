import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Chip,
  TablePagination
} from '@mui/material';
import { Lightbulb, LightbulbOutlined } from '@mui/icons-material';
import moment from 'moment';
import deviceService from '../../services/deviceService';

const ControlHistory = ({ deviceId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    loadHistory();
  }, [deviceId, page, rowsPerPage]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const response = await deviceService.getControlHistory(
        deviceId, 
        rowsPerPage, 
        page * rowsPerPage
      );
      if (response.success) {
        setHistory(response.data);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getLedIcon = (status) => {
    return status === 'ON' ? 
      <Lightbulb sx={{ color: 'warning.main', fontSize: 20 }} /> : 
      <LightbulbOutlined sx={{ fontSize: 20 }} />;
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Control History
      </Typography>
      
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Time</TableCell>
              <TableCell>User</TableCell>
              <TableCell align="center">LED 1 (Red)</TableCell>
              <TableCell align="center">LED 2 (Green)</TableCell>
              <TableCell align="center">LED 3 (Blue)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {history.map((record) => (
              <TableRow key={record.id}>
                <TableCell>
                  {moment(record.timestamp).format('DD/MM/YYYY HH:mm:ss')}
                </TableCell>
                <TableCell>
                  <Chip 
                    label={record.updated_by_username} 
                    size="small"
                    color={record.updated_by_username === 'admin' ? 'primary' : 'default'}
                  />
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    {getLedIcon(record.led1_display)}
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {record.led1_display}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    {getLedIcon(record.led2_display)}
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {record.led2_display}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <Box display="flex" alignItems="center" justifyContent="center">
                    {getLedIcon(record.led3_display)}
                    <Typography variant="body2" sx={{ ml: 1 }}>
                      {record.led3_display}
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={-1} // Unknown total count
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Paper>
  );
};

export default ControlHistory;