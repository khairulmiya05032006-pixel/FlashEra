const fs = require('fs');

const replacements = {
  "AiPromptBox.jsx": {
    "import { Sparkles, CornerDownLeft } from 'lucide-react';": "import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';\nimport KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';",
    "<Sparkles": "<AutoAwesomeIcon",
    "<CornerDownLeft": "<KeyboardReturnIcon"
  },
  "PrioritiesCard.jsx": {
    "import { Check, Clock, AlertCircle } from 'lucide-react';": "import CheckIcon from '@mui/icons-material/Check';\nimport AccessTimeIcon from '@mui/icons-material/AccessTime';\nimport ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';",
    "<Check": "<CheckIcon",
    "<Clock": "<AccessTimeIcon",
    "<AlertCircle": "<ErrorOutlineIcon"
  },
  "QuickActions.jsx": {
    "import { Plus, StickyNote, Video, Upload } from 'lucide-react';": "import AddIcon from '@mui/icons-material/Add';\nimport NoteIcon from '@mui/icons-material/Note';\nimport VideocamIcon from '@mui/icons-material/Videocam';\nimport UploadIcon from '@mui/icons-material/Upload';",
    "<Plus": "<AddIcon",
    "<StickyNote": "<NoteIcon",
    "<Video": "<VideocamIcon",
    "<Upload": "<UploadIcon"
  },
  "RecentDocuments.jsx": {
    "import { FileText, FileSpreadsheet, FileImage } from 'lucide-react';": "import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';\nimport TableChartIcon from '@mui/icons-material/TableChart';\nimport ImageIcon from '@mui/icons-material/Image';",
    "<FileText": "<InsertDriveFileIcon",
    "<FileSpreadsheet": "<TableChartIcon",
    "<FileImage": "<ImageIcon"
  },
  "RecentNotes.jsx": {
    "import { FileText } from 'lucide-react';": "import DescriptionIcon from '@mui/icons-material/Description';",
    "<FileText": "<DescriptionIcon"
  },
  "ScheduleCard.jsx": {
    "import { Calendar, Video } from 'lucide-react';": "import CalendarTodayIcon from '@mui/icons-material/CalendarToday';\nimport VideocamIcon from '@mui/icons-material/Videocam';",
    "<Calendar": "<CalendarTodayIcon",
    "<Video": "<VideocamIcon"
  }
};

for (const [file, changes] of Object.entries(replacements)) {
  const path = `client/src/components/dashboard/${file}`;
  if (fs.existsSync(path)) {
    let content = fs.readFileSync(path, 'utf8');
    for (const [search, replace] of Object.entries(changes)) {
      content = content.split(search).join(replace);
    }
    fs.writeFileSync(path, content);
  }
}
