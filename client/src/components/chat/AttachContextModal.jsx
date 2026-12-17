import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, Box, Typography, Tabs, Tab, List, ListItem, ListItemButton, ListItemText, CircularProgress, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import api from '../../services/api';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other} className="h-[300px] overflow-y-auto">
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

export default function AttachContextModal({ open, onClose, onAttach }) {
  const [tab, setTab] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchItems(tab);
    }
  }, [open, tab]);

  const fetchItems = async (tabIndex) => {
    setLoading(true);
    setItems([]);
    try {
      let endpoint = '';
      if (tabIndex === 0) endpoint = '/notes';
      else if (tabIndex === 1) endpoint = '/tasks';
      else if (tabIndex === 2) endpoint = '/meetings';
      else if (tabIndex === 3) endpoint = '/documents';

      const res = await api.get(`${endpoint}?limit=10`);
      
      // Map data consistently
      const mapped = (res.data.data || res.data.notes || res.data.tasks || res.data.meetings || res.data.documents || []).map(item => ({
        id: item._id,
        title: item.title || item.name || 'Untitled',
        type: tabIndex === 0 ? 'NOTE' : tabIndex === 1 ? 'TASK' : tabIndex === 2 ? 'MEETING' : 'DOCUMENT'
      }));
      setItems(mapped);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (item) => {
    onAttach({ id: item.id, type: item.type, title: item.title });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" PaperProps={{ sx: { bgcolor: 'var(--color-surface-elevated)', color: 'var(--color-text-primary)' } }}>
      <DialogTitle sx={{ borderBottom: '1px solid var(--color-border)', m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Attach Context
        <IconButton onClick={onClose} sx={{ color: 'var(--color-text-secondary)', '&:hover': { color: 'var(--color-text-primary)' } }} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'var(--color-border)' }}>
          <Tabs value={tab} onChange={(e, v) => setTab(v)} textColor="primary" indicatorColor="primary">
            <Tab label="Notes" sx={{ color: 'var(--color-text-secondary)', '&.Mui-selected': { color: 'var(--color-brand)' } }} />
            <Tab label="Tasks" sx={{ color: 'var(--color-text-secondary)', '&.Mui-selected': { color: 'var(--color-brand)' } }} />
            <Tab label="Meetings" sx={{ color: 'var(--color-text-secondary)', '&.Mui-selected': { color: 'var(--color-brand)' } }} />
            <Tab label="Docs" sx={{ color: 'var(--color-text-secondary)', '&.Mui-selected': { color: 'var(--color-brand)' } }} />
          </Tabs>
        </Box>

        <Box sx={{ p: 2 }}>
          {loading ? (
            <Box className="flex justify-center items-center h-full pt-10">
              <CircularProgress size={24} />
            </Box>
          ) : (
            <List disablePadding>
              {items.map((item) => (
                <ListItem key={item.id} disablePadding sx={{ mb: 1 }}>
                  <ListItemButton 
                    onClick={() => handleSelect(item)}
                    sx={{ bgcolor: 'var(--color-surface-secondary)', borderRadius: 1, '&:hover': { bgcolor: 'rgba(59,130,246,0.2)' } }}
                  >
                    <ListItemText 
                      primary={item.title} 
                      primaryTypographyProps={{ fontSize: '14px', noWrap: true }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
              {items.length === 0 && (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
                  No items found.
                </Typography>
              )}
            </List>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
}


