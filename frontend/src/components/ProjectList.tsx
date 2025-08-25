import React, { useEffect, useState } from 'react';
import { Box, List, ListItem, ListItemText, IconButton, CircularProgress, Typography, Dialog, DialogTitle, DialogContent, TextField, DialogActions, Button, InputBase, Menu, MenuItem } from '@mui/material';
import ListItemButton from '@mui/material/ListItemButton';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import { useProjectStore } from '../stores/projectStore';

export const ProjectList: React.FC = () => {
  const {
    projects,
    selectedProjectId,
    setProjects,
    selectProject,
    addProject,
    updateProject,
    removeProject,
  } = useProjectStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuProjectId, setMenuProjectId] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get('/api/projects');
        const data = Array.isArray(res.data) ? res.data : Array.isArray(res.data.projects) ? res.data.projects : [];
        setProjects(data);
      } catch (err: any) {
        setError('Failed to load projects');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [setProjects]);

  const handleCreate = async () => {
    if (!newProjectName.trim()) return;
    setCreating(true);
    try {
      const res = await axios.post('/api/projects', { name: newProjectName });
      addProject(res.data);
      setOpen(false);
      setNewProjectName('');
    } catch {
      setError('Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const handleEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditName(name);
    setMenuAnchorEl(null);
    setMenuProjectId(null);
  };

  const handleEditSave = async (id: string) => {
    if (!editName.trim()) return;
    setEditLoading(true);
    try {
      const res = await axios.patch(`/api/projects/${id}`, { name: editName });
      updateProject(res.data);
      setEditingId(null);
      setEditName('');
    } catch {
      setError('Failed to update project');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteLoading(true);
    try {
      await axios.delete(`/api/projects/${id}`);
      removeProject(id);
      setDeleteId(null);
    } catch {
      setError('Failed to delete project');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, id: string) => {
    setMenuAnchorEl(event.currentTarget);
    setMenuProjectId(id);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setMenuProjectId(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2" color="rgba(255,255,255,0.7)">
          Projects
        </Typography>
        <IconButton size="small" sx={{ ml: 1, color: '#00ffe7' }} onClick={() => setOpen(true)}>
          <AddIcon fontSize="small" />
        </IconButton>
      </Box>
      {loading ? (
        <CircularProgress size={24} sx={{ color: '#00ffe7', my: 2 }} />
      ) : error ? (
        <Typography color="error" fontSize={14}>{error}</Typography>
      ) : (
        <List dense sx={{ color: '#fff', mb: 2 }}>
          {projects.length === 0 ? (
            <ListItem>
              <ListItemText primary="No projects yet" primaryTypographyProps={{ color: 'rgba(255,255,255,0.5)' }} />
            </ListItem>
          ) : (
            projects.map((project) => (
              editingId === project.id ? (
                <ListItem key={project.id} sx={{ bgcolor: 'rgba(0,255,231,0.08)', borderRadius: 2, mb: 0.5 }}>
                  <InputBase
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    sx={{ color: '#fff', flex: 1, fontWeight: 600, fontSize: 15, bgcolor: 'rgba(255,255,255,0.04)', borderRadius: 1, px: 1 }}
                    disabled={editLoading}
                    autoFocus
                  />
                  <IconButton onClick={() => handleEditSave(project.id)} disabled={editLoading} sx={{ color: '#00ffe7' }}>
                    <CheckIcon />
                  </IconButton>
                  <IconButton onClick={() => { setEditingId(null); setEditName(''); }} disabled={editLoading} sx={{ color: '#fff' }}>
                    <CloseIcon />
                  </IconButton>
                </ListItem>
              ) : (
                <ListItemButton
                  key={project.id}
                  selected={selectedProjectId === project.id}
                  onClick={() => selectProject(project.id)}
                  sx={{
                    bgcolor: selectedProjectId === project.id ? 'rgba(0,255,231,0.12)' : 'inherit',
                    borderRadius: 2,
                    mb: 0.5,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <ListItemText primary={project.name} />
                  <IconButton size="small" onClick={e => { e.stopPropagation(); handleMenuOpen(e, project.id); }}>
                    <MoreVertIcon />
                  </IconButton>
                  <Menu
                    anchorEl={menuAnchorEl}
                    open={Boolean(menuAnchorEl) && menuProjectId === project.id}
                    onClose={handleMenuClose}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                  >
                    <MenuItem onClick={() => { handleEdit(project.id, project.name); handleMenuClose(); }}>
                      <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
                    </MenuItem>
                    <MenuItem onClick={() => { setDeleteId(project.id); handleMenuClose(); }} sx={{ color: 'error.main' }}>
                      <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete
                    </MenuItem>
                  </Menu>
                </ListItemButton>
              )
            ))
          )}
        </List>
      )}
      {/* New Project Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>New Project</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Project Name"
            fullWidth
            value={newProjectName}
            onChange={e => setNewProjectName(e.target.value)}
            disabled={creating}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={creating}>Cancel</Button>
          <Button onClick={handleCreate} disabled={creating || !newProjectName.trim()} variant="contained">
            {creating ? <CircularProgress size={20} /> : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)}>
        <DialogTitle>Delete Project</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this project?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} disabled={deleteLoading}>Cancel</Button>
          <Button onClick={() => deleteId && handleDelete(deleteId)} color="error" variant="contained" disabled={deleteLoading}>
            {deleteLoading ? <CircularProgress size={20} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
