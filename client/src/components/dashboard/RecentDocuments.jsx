import React from 'react';
import { Box, Typography, Button, List, ListItemButton } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import TableChartIcon from '@mui/icons-material/TableChart';
import ImageIcon from '@mui/icons-material/Image';
import DescriptionIcon from '@mui/icons-material/Description';
import UploadIcon from '@mui/icons-material/Upload';
import SectionHeader from './SectionHeader';

export default function RecentDocuments({ documents }) {
  const navigate = useNavigate();

  const getFileIcon = (type) => {
    switch (type) {
      case 'PDF': return <InsertDriveFileIcon sx={{ fontSize: 18, color: '#F3CA20' }} />;
      case 'IMAGE': return <ImageIcon sx={{ fontSize: 18, color: '#F3CA20' }} />;
      case 'EXCEL': return <TableChartIcon sx={{ fontSize: 18, color: '#F3CA20' }} />;
      case 'TEXT': return <DescriptionIcon sx={{ fontSize: 18, color: '#F3CA20' }} />;
      default: return <InsertDriveFileIcon sx={{ fontSize: 18, color: '#F3CA20' }} />;
    }
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <SectionHeader>Recent Documents</SectionHeader>
      <Box sx={{ borderTop: '1px solid #26313D', mb: 2 }} />
      
      {documents.length === 0 ? (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={4} flex={1}>
          <UploadIcon sx={{ fontSize: 32, color: '#667085' }} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 3 }}>
            No documents yet.
          </Typography>
          <Button component={Link} to="/documents" variant="contained" color="primary">
            Upload
          </Button>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <List disablePadding>
            {documents.map(doc => (
              <ListItemButton
                key={doc._id}
                onClick={() => navigate('/documents')}
                sx={{
                  height: 48,
                  px: 1,
                  borderRadius: 1,
                  transition: 'background 150ms ease-out',
                  '&:hover': { bgcolor: '#1C2A3A' }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  {getFileIcon(doc.fileType)}
                  <Typography 
                    variant="body2" 
                    sx={{ ml: 2, fontWeight: 500, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}
                  >
                    {doc.originalName}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', ml: 2, flexShrink: 0 }}>
                    {formatSize(doc.size)}
                  </Typography>
                </Box>
              </ListItemButton>
            ))}
          </List>
          
          <Box sx={{ mt: 'auto', pt: 2 }}>
            <Button 
              component={Link}
              to="/documents"
              sx={{ color: 'primary.main', textTransform: 'none', fontWeight: 500, p: 0, '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } }}
            >
              View all  
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
}
