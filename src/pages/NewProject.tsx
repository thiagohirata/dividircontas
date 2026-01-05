
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { v4 as uuidv4 } from 'uuid';
import { TextInput, Button, Container, Title, NumberInput } from '@mantine/core';

function NewProject() {
  const [name, setName] = useState('');
  const [numFamilies, setNumFamilies] = useState(2);
  const navigate = useNavigate();
  const addProject = useStore((state) => state.addProject);

  const handleSubmit = () => {
    const families = Array.from({ length: numFamilies }, (_, i) => ({
      id: uuidv4(),
      name: `Family ${i + 1}`,
      members: 1,
    }));

    const newProject = {
      name,
      families,
      items: [],
    };
    
    const createdProject = addProject(newProject);
    navigate(`/project/${createdProject.id}`);
  };

  return (
    <Container size="sm" style={{ marginTop: '2rem' }}>
      <Title order={2} align="center" mb="lg">Create a New Project</Title>
      <TextInput
        label="Project Name"
        placeholder="Enter project name"
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
        required
        mb="md"
      />
      <NumberInput
        label="Number of Families"
        value={numFamilies}
        onChange={(val) => setNumFamilies(val || 1)}
        min={1}
        required
        mb="xl"
      />
      <Button onClick={handleSubmit} fullWidth disabled={!name}>
        Create Project
      </Button>
    </Container>
  );
}

export default NewProject;
