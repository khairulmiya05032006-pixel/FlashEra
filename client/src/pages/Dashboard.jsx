import React from 'react';
import { Box, Grid } from '@mui/material';

import Greeting from '../components/dashboard/Greeting';
import AiPromptBox from '../components/dashboard/AiPromptBox';
import PrioritiesCard from '../components/dashboard/PrioritiesCard';
import ScheduleCard from '../components/dashboard/ScheduleCard';
import QuickActions from '../components/dashboard/QuickActions';
import RecentNotes from '../components/dashboard/RecentNotes';
import RecentDocuments from '../components/dashboard/RecentDocuments';

export default function Dashboard() {
  return (
    <main>
      <Box sx={{ maxWidth: '1440px', mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2.5, md: 4 } }}>
        <Greeting />
        <AiPromptBox onSuccess={fetchDashboardData} />
        
        <Grid container spacing={3} sx={{ mb: { xs: 2.5, md: 4 } }}>
          <Grid item xs={12} md={7} lg={8}>
            <PrioritiesCard />
          </Grid>
          <Grid item xs={12} md={5} lg={4}>
            <ScheduleCard />
          </Grid>
        </Grid>
        
        <QuickActions />
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <RecentNotes />
          </Grid>
          <Grid item xs={12} md={6}>
            <RecentDocuments />
          </Grid>
        </Grid>
      </Box>
    </main>
  );
}

