import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import LogoutIcon from '@mui/icons-material/Logout';
import { useModelStore } from '../stores/modelStore';
import { useToast } from '../contexts/ToastContext';
import { Layout } from '../components/Layout';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import axios from 'axios'; // Added axios import

// Model icons mapping
const modelIcons: Record<string, React.ReactNode> = {
  'ChatGPT 5': <SmartToyIcon sx={{ color: '#00ffe7' }} />,
  'Gemini 2.5 Pro': <SmartToyIcon sx={{ color: '#7b61ff' }} />,
  'DeepSeek': <SmartToyIcon sx={{ color: '#1e90ff' }} />,
  'Perplexity Sonar Pro': <SmartToyIcon sx={{ color: '#00bfae' }} />,
  'Claude Sonnet 4': <SmartToyIcon sx={{ color: '#ffb300' }} />,
  'Grok 4': <SmartToyIcon sx={{ color: '#ff5252' }} />,
  'Grok 5': <SmartToyIcon sx={{ color: '#ff6b6b' }} />,
};

export const SettingsPage: React.FC = () => {
  const { models, setModels, deleteModel } = useModelStore();
  const { showToast } = useToast();
  const { logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const modelNameInputRef = useRef<HTMLInputElement>(null);
  
  // Profile state
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Add AI Model state
  const [newModel, setNewModel] = useState({
    name: '',
    apiKey: '',
    type: 'openai', // Add model type selection
  });

  // Model editing state
  const [editingModel, setEditingModel] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [modelToDelete, setModelToDelete] = useState<any>(null);

  // Form validation
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // API key testing state
  const [isTestingApiKey, setIsTestingApiKey] = useState(false);
  const [apiKeyTestResult, setApiKeyTestResult] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  // Auto-focus on model name input when navigating from sidebar
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const focusParam = searchParams.get('focus');
    
    if (focusParam === 'add-model' && modelNameInputRef.current) {
      // Small delay to ensure the component is fully rendered
      setTimeout(() => {
        modelNameInputRef.current?.focus();
      }, 100);
    }
  }, [location.search]);

  const handleProfileChange = (field: string, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateProfile = () => {
    const newErrors: Record<string, string> = {};
    
    if (!profile.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!profile.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(profile.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (profile.newPassword && profile.newPassword.length < 6) {
      newErrors.newPassword = 'Password must be at least 6 characters';
    }
    
    if (profile.newPassword && profile.newPassword !== profile.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = () => {
    if (validateProfile()) {
      // TODO: Implement API call to save profile
      showToast('Profile updated successfully!', 'success');
      // Clear password fields
      setProfile(prev => ({
        ...prev,
        password: '',
        newPassword: '',
        confirmPassword: '',
      }));
    }
  };

  const handleNewModelChange = (field: string, value: string) => {
    setNewModel(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateNewModel = () => {
    const newErrors: Record<string, string> = {};
    
    if (!newModel.name.trim()) {
      newErrors.modelName = 'Model name is required';
    }
    
    if (!newModel.apiKey.trim()) {
      newErrors.apiKey = 'API key is required';
    }
    
    // Basic API key format validation
    if (newModel.apiKey.trim()) {
      if (newModel.type === 'openai' && !newModel.apiKey.startsWith('sk-')) {
        newErrors.apiKey = 'OpenAI API key should start with "sk-"';
      } else if (newModel.type === 'gemini' && newModel.apiKey.length < 10) {
        newErrors.apiKey = 'Gemini API key seems too short';
      } else if (newModel.type === 'huggingface' && newModel.apiKey.length < 10) {
        newErrors.apiKey = 'Hugging Face API key seems too short';
      }
    }
    
    // Check for duplicate model name
    const existingModel = models.find(model => model.name === newModel.name.trim());
    if (existingModel) {
      newErrors.modelName = 'Model with this name already exists';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const testApiKey = async () => {
    if (!newModel.apiKey.trim()) {
      showToast('Please enter an API key to test', 'error');
      return;
    }

    if (newModel.type === 'custom') {
      showToast('Custom model type - validation skipped', 'success');
      return;
    }

    setIsTestingApiKey(true);
    setApiKeyTestResult(null);

    try {
      const response = await axios.post('/api/test-api-key', {
        type: newModel.type,
        api_key: newModel.apiKey.trim()
      });

      const result = response.data;
      setApiKeyTestResult(result);
      
      if (result.valid) {
        showToast('API key is valid!', 'success');
      } else {
        showToast(result.message, 'error');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Failed to test API key';
      setApiKeyTestResult({
        valid: false,
        message: errorMessage
      });
      showToast(errorMessage, 'error');
    } finally {
      setIsTestingApiKey(false);
    }
  };

  const testEditApiKey = async () => {
    if (!editingModel?.apiKey?.trim()) {
      showToast('Please enter an API key to test', 'error');
      return;
    }

    if (editingModel.type === 'custom') {
      showToast('Custom model type - validation skipped', 'success');
      return;
    }

    try {
      const response = await axios.post('/api/test-api-key', {
        type: editingModel.type,
        api_key: editingModel.apiKey.trim()
      });

      const result = response.data;
      
      if (result.valid) {
        showToast('API key is valid!', 'success');
      } else {
        showToast(result.message, 'error');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Failed to test API key';
      showToast(errorMessage, 'error');
    }
  };

  const handleSaveNewModel = async () => {
    if (validateNewModel()) {
      try {
        // Call backend API to create model with proper validation
        const response = await axios.post('/api/models', {
          name: newModel.name.trim(),
          type: newModel.type,
          api_key: newModel.apiKey.trim(),
          description: 'AI Model'
        });

        // Add the new model to the store
        const newModelObj = response.data;
        const updatedModels = [...models, newModelObj];
        setModels(updatedModels);

        // Clear form
        setNewModel({ name: '', apiKey: '', type: 'openai' });
        
        // Show success message
        showToast(`Model "${newModelObj.name}" added successfully!`, 'success');
      } catch (error: any) {
        // Handle specific error messages from backend
        const errorMessage = error.response?.data?.detail || 'Failed to add model';
        showToast(errorMessage, 'error');
      }
    }
  };

  const handleLogout = () => {
    logout();
    showToast('Logged out successfully!', 'success');
    navigate('/login');
  };

  const handleEditModel = (model: any) => {
    setEditingModel({ ...model });
    setEditDialogOpen(true);
  };

  const handleSaveModel = async () => {
    if (!editingModel.name.trim()) {
      showToast('Model name is required', 'error');
      return;
    }
    
    if (!editingModel.apiKey.trim()) {
      showToast('API key is required', 'error');
      return;
    }

    try {
      // Call backend API to update model with proper validation
      const response = await axios.put(`/api/models/${editingModel.id}`, {
        name: editingModel.name.trim(),
        type: editingModel.type,
        api_key: editingModel.apiKey.trim(),
        description: editingModel.description || 'AI Model'
      });

      // Update model in store
      const updatedModels = models.map(model => 
        model.id === editingModel.id ? response.data : model
      );
      setModels(updatedModels);
      
      setEditDialogOpen(false);
      setEditingModel(null);
      showToast('Model updated successfully!', 'success');
    } catch (error: any) {
      // Handle specific error messages from backend
      const errorMessage = error.response?.data?.detail || 'Failed to update model';
      showToast(errorMessage, 'error');
    }
  };

  const handleDeleteModel = (model: any) => {
    setModelToDelete(model);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteModel = async () => {
    if (modelToDelete) {
      try {
        await deleteModel(modelToDelete.id);
        setDeleteDialogOpen(false);
        setModelToDelete(null);
        showToast(`Model "${modelToDelete.name}" deleted successfully!`, 'success');
      } catch (error: any) {
        const errorMessage = error.response?.data?.detail || 'Failed to delete model';
        showToast(errorMessage, 'error');
      }
    }
  };

  return (
    <Layout>
      <Box sx={{ 
        p: { xs: 2, sm: 3, md: 4 }, 
        maxWidth: 800, 
        mx: 'auto',
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <Typography 
          variant="h4" 
          color="#fff" 
          fontWeight={700} 
          mb={4}
          sx={{ 
            fontSize: { xs: '1.75rem', sm: '2.125rem' },
            textAlign: { xs: 'center', sm: 'left' }
          }}
        >
          Settings
        </Typography>

        {/* Profile Section */}
        <Card sx={{ 
          bgcolor: 'rgba(24, 28, 40, 0.85)', 
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 2,
          mb: 4
        }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              color="#fff" 
              fontWeight={600} 
              mb={3}
              sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
            >
              Profile Settings
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                label="Name"
                value={profile.name}
                onChange={(e) => handleProfileChange('name', e.target.value)}
                error={!!errors.name}
                helperText={errors.name}
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <TextField
                label="Email"
                type="email"
                value={profile.email}
                onChange={(e) => handleProfileChange('email', e.target.value)}
                error={!!errors.email}
                helperText={errors.email}
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <TextField
                label="Current Password"
                type="password"
                value={profile.password}
                onChange={(e) => handleProfileChange('password', e.target.value)}
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <TextField
                label="New Password"
                type="password"
                value={profile.newPassword}
                onChange={(e) => handleProfileChange('newPassword', e.target.value)}
                error={!!errors.newPassword}
                helperText={errors.newPassword}
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <TextField
                label="Confirm New Password"
                type="password"
                value={profile.confirmPassword}
                onChange={(e) => handleProfileChange('confirmPassword', e.target.value)}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <Button
                variant="contained"
                onClick={handleSaveProfile}
                sx={{
                  bgcolor: '#00ffe7',
                  color: '#222',
                  fontWeight: 600,
                  '&:hover': { bgcolor: '#00e6d1' },
                  '&:focus': { outline: 'none'},
                  alignSelf: { xs: 'stretch', sm: 'flex-start' },
                  width: { xs: '100%', sm: 'auto' },
                }}
              >
                Save Profile
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Add AI Model Section */}
        <Card sx={{ 
          bgcolor: 'rgba(24, 28, 40, 0.85)', 
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 2,
          mb: 4
        }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              color="#fff" 
              fontWeight={600} 
              mb={3}
              sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
            >
              Add AI Model
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                label="Model Name"
                value={newModel.name}
                onChange={(e) => handleNewModelChange('name', e.target.value)}
                error={!!errors.modelName}
                helperText={errors.modelName}
                inputRef={modelNameInputRef}
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <FormControl fullWidth>
                <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Model Type</InputLabel>
                <Select
                  value={newModel.type}
                  onChange={(e: any) => handleNewModelChange('type', e.target.value)}
                  sx={{
                    color: '#fff',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00ffe7' },
                    '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.7)' },
                  }}
                >
                  <MenuItem value="openai">OpenAI (GPT-3.5/4)</MenuItem>
                  <MenuItem value="gemini">Google Gemini</MenuItem>
                  <MenuItem value="huggingface">Hugging Face</MenuItem>
                  <MenuItem value="custom">Custom Model</MenuItem>
                </Select>
              </FormControl>
              
              <TextField
                label="API Key"
                type="password"
                value={newModel.apiKey}
                onChange={(e) => handleNewModelChange('apiKey', e.target.value)}
                error={!!errors.apiKey}
                helperText={
                  errors.apiKey || 
                  (apiKeyTestResult && (
                    <span style={{ color: apiKeyTestResult.valid ? '#00ffe7' : '#ff6b6b' }}>
                      {apiKeyTestResult.message}
                    </span>
                  ))
                }
                sx={{
                  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                  '& .MuiOutlinedInput-root': {
                    color: '#fff',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                    '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                    '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                  },
                }}
              />
              
              <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Button
                  variant="outlined"
                  onClick={testApiKey}
                  disabled={isTestingApiKey || !newModel.apiKey.trim() || newModel.type === 'custom'}
                  sx={{
                    color: '#00ffe7',
                    borderColor: '#00ffe7',
                    fontWeight: 600,
                    '&:hover': { 
                      borderColor: '#00e6d1',
                      bgcolor: 'rgba(0,255,231,0.1)'
                    },
                    '&:disabled': {
                      color: 'rgba(255,255,255,0.3)',
                      borderColor: 'rgba(255,255,255,0.2)'
                    },
                    flex: 1,
                  }}
                >
                  {isTestingApiKey ? 'Testing...' : 'Test API Key'}
                </Button>
                
                <Button
                  variant="contained"
                  onClick={handleSaveNewModel}
                  sx={{
                    bgcolor: '#00ffe7',
                    color: '#222',
                    fontWeight: 600,
                    '&:hover': { bgcolor: '#00e6d1' },
                    '&:focus': { outline: 'none'},
                    flex: 1,
                  }}
                >
                  Save Model
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* AI Models Section */}
        <Card sx={{ 
          bgcolor: 'rgba(24, 28, 40, 0.85)', 
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 2
        }}>
          <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              color="#fff" 
              fontWeight={600} 
              mb={3}
              sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
            >
              AI Models Management
            </Typography>
            
            {models.length === 0 ? (
              <Typography 
                color="rgba(255,255,255,0.6)" 
                textAlign="center" 
                py={4}
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
              >
                No AI models added yet. Add models from the sidebar to manage them here.
              </Typography>
            ) : (
              <List>
                {models.map((model, index) => (
                  <React.Fragment key={model.id}>
                    <ListItem sx={{ 
                      px: 0,
                      flexDirection: { xs: 'column', sm: 'row' },
                      alignItems: { xs: 'flex-start', sm: 'center' },
                      gap: { xs: 1, sm: 0 }
                    }}>
                      <Box sx={{
                        display: 'flex', 
                        alignItems: 'center', 
                        mr: { xs: 0, sm: 2 },
                        mb: { xs: 1, sm: 0 }
                      }}>
                        {modelIcons[model.name] || <SmartToyIcon sx={{ color: '#00ffe7' }} />}
                      </Box>
                      <ListItemText
                        primary={
                          <Typography 
                            color="#fff" 
                            fontWeight={500}
                            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                          >
                            {model.name}
                          </Typography>
                        }
                        secondary={
                          <Typography 
                            color="rgba(255,255,255,0.6)" 
                            fontSize="0.875rem"
                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                          >
                            {model.description || 'AI Model'}
                          </Typography>
                        }
                        sx={{ 
                          flex: { xs: '1', sm: 'auto' },
                          width: { xs: '100%', sm: 'auto' }
                        }}
                      />
                      <ListItemSecondaryAction sx={{ 
                        position: { xs: 'static', sm: 'absolute' },
                        right: { xs: 'auto', sm: 0 },
                        display: 'flex',
                        gap: 1,
                        mt: { xs: 1, sm: 0 }
                      }}>
                        <IconButton
                          onClick={() => handleEditModel(model)}
                          sx={{
                            color: 'rgba(255,255,255,0.7)',
                            '&:hover': { color: '#00ffe7' },
                            '&:focus': {
                              outline: 'none',
                            },
                            size: { xs: 'small', sm: 'medium' }
                          }}
                        >
                          <EditIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} />
                        </IconButton>
                        <IconButton
                          onClick={() => handleDeleteModel(model)}
                          sx={{
                            color: 'rgba(255,255,255,0.7)',
                            '&:hover': { color: '#ff6b6b' },
                            '&:focus': {
                              outline: 'none',
                            },
                            size: { xs: 'small', sm: 'medium' }
                          }}
                        >
                          <DeleteIcon sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }} />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < models.length - 1 && (
                      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
                    )}
                  </React.Fragment>
                ))}
              </List>
            )}
          </CardContent>
        </Card>


      {/* Logout Section */}
      <Card sx={{ 
        bgcolor: 'rgba(24, 28, 40, 0.85)', 
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 2,
        mt: 2
      }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {/* <Typography 
            variant="h6" 
            color="#fff" 
            fontWeight={600} 
            mb={3}
            sx={{ fontSize: { xs: '1.1rem', sm: '1.25rem' } }}
          >
            Account
          </Typography> */}
          
          <Button
            variant="contained"
            onClick={handleLogout}
            startIcon={<LogoutIcon />}
            sx={{
              bgcolor: '#ff6b6b',
              color: '#fff',
              fontWeight: 600,
              borderRadius: 2,
              width: '100%',
              py: 1.5,
              px: 3,
              '&:hover': { 
                bgcolor: '#ff5252',
              },
              '&:focus': {
                outline: 'none',
                boxShadow: 'none',
                bgcolor: '#ff6b6b',
              },
              '&:focus-visible': {
                outline: 'none',
                boxShadow: 'none',
                bgcolor: '#ff6b6b',
              },
              alignSelf: { xs: 'stretch', sm: 'flex-start' },
              // width: { xs: '100%', sm: 'auto' },
              // minWidth: { sm: 200 },
            }}
          >
            Logout
          </Button>
        </CardContent>
      </Card>
      </Box>

      {/* Edit Model Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: 'rgba(24, 28, 40, 0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 2,
            minWidth: 400,
          },
        }}
      >
        <DialogTitle sx={{ color: '#fff', fontWeight: 600 }}>
          Edit AI Model
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Model Name"
              value={editingModel?.name || ''}
              onChange={(e) => setEditingModel((prev: any) => ({ ...prev, name: e.target.value }))}
              sx={{
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                '& .MuiOutlinedInput-root': {
                  color: '#fff',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                  '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                },
              }}
            />
            
            <FormControl fullWidth>
              <InputLabel sx={{ color: 'rgba(255,255,255,0.7)' }}>Model Type</InputLabel>
              <Select
                value={editingModel?.type || 'openai'}
                onChange={(e: any) => setEditingModel((prev: any) => ({ ...prev, type: e.target.value }))}
                sx={{
                  color: '#fff',
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,255,231,0.5)' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00ffe7' },
                  '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.7)' },
                }}
              >
                <MenuItem value="openai">OpenAI (GPT-3.5/4)</MenuItem>
                <MenuItem value="gemini">Google Gemini</MenuItem>
                <MenuItem value="huggingface">Hugging Face</MenuItem>
                <MenuItem value="custom">Custom Model</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="API Key"
              type="password"
              value={editingModel?.apiKey || ''}
              onChange={(e) => setEditingModel((prev: any) => ({ ...prev, apiKey: e.target.value }))}
              sx={{
                '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.7)' },
                '& .MuiOutlinedInput-root': {
                  color: '#fff',
                  '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(0,255,231,0.5)' },
                  '&.Mui-focused fieldset': { borderColor: '#00ffe7' },
                },
              }}
            />
            
            <Button
              variant="outlined"
              onClick={testEditApiKey}
              disabled={!editingModel?.apiKey?.trim() || editingModel?.type === 'custom'}
              sx={{
                color: '#00ffe7',
                borderColor: '#00ffe7',
                fontWeight: 600,
                '&:hover': { 
                  borderColor: '#00e6d1',
                  bgcolor: 'rgba(0,255,231,0.1)'
                },
                '&:disabled': {
                  color: 'rgba(255,255,255,0.3)',
                  borderColor: 'rgba(255,255,255,0.2)'
                },
              }}
            >
              Test API Key
            </Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => setEditDialogOpen(false)}
            sx={{
              color: 'rgba(255,255,255,0.7)',
              borderColor: 'rgba(255,255,255,0.2)',
              '&:hover': {
                borderColor: 'rgba(255,255,255,0.4)',
                bgcolor: 'rgba(255,255,255,0.05)',
              },
            }}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveModel}
            sx={{
              bgcolor: '#00ffe7',
              color: '#222',
              fontWeight: 600,
              '&:hover': { bgcolor: '#00e6d1' },
              '&:focus': { outline: 'none'},
            }}
            variant="contained"
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: 'rgba(24, 28, 40, 0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 2,
            minWidth: 400,
          },
        }}
      >
        <DialogTitle sx={{ color: '#fff', fontWeight: 600 }}>
          Delete AI Model
        </DialogTitle>
        <DialogContent>
          <Typography color="rgba(255,255,255,0.8)" sx={{ pt: 1 }}>
            Are you sure you want to delete "{modelToDelete?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{
              color: 'rgba(255,255,255,0.7)',
              borderColor: 'rgba(255,255,255,0.2)',
              '&:hover': {
                borderColor: 'rgba(255,255,255,0.4)',
                bgcolor: 'rgba(255,255,255,0.05)',
              },
            }}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDeleteModel}
            sx={{
              bgcolor: '#ff6b6b',
              color: '#fff',
              fontWeight: 600,
              '&:hover': { bgcolor: '#ff5252' },
              '&:focus': { outline: 'none'},
            }}
            variant="contained"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
};
